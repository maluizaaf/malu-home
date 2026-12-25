import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getPaymentProvider } from "@/lib/payments";

/**
 * Webhook autenticado para confirmação automática de pagamentos Pix integrados.
 * Valida assinatura HMAC e consulta o status real diretamente no provedor.
 */
export async function POST(request: Request) {
  const provider = getPaymentProvider();
  if (!provider.isConfigured()) {
    return NextResponse.json({ error: "Provedor não configurado." }, { status: 503 });
  }

  const rawBody = await request.text();
  const verification = await provider.verifyWebhook(rawBody, request.headers);

  if (!verification.valid || !verification.providerPaymentId || !verification.status) {
    return NextResponse.json(
      { error: verification.reason || "Assinatura de webhook inválida." },
      { status: 401 }
    );
  }

  const contribution = await prisma.contribution.findUnique({
    where: { providerPaymentId: verification.providerPaymentId },
  });

  if (!contribution) {
    // Retorna 200 para evitar reenvios infinitos de eventos de terceiros desconhecidos
    return NextResponse.json({ ok: true, ignored: true });
  }

  // Idempotência: se já está confirmado, não sobrescreve
  if (contribution.status === "CONFIRMED" && verification.status === "CONFIRMED") {
    return NextResponse.json({ ok: true, alreadyConfirmed: true });
  }

  await prisma.contribution.update({
    where: { id: contribution.id },
    data: {
      status: verification.status,
      confirmedAt:
        verification.status === "CONFIRMED"
          ? contribution.confirmedAt ?? new Date()
          : contribution.confirmedAt,
    },
  });

  return NextResponse.json({ ok: true });
}
