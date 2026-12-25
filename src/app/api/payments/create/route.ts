import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { NOTE_COLORS } from "@/lib/format";
import { getPaymentProvider } from "@/lib/payments";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contributionCreateSchema } from "@/lib/validation";

/**
 * Modalidade B: Criação de cobrança Pix integrada.
 * Nunca simula pagamentos concluídos. Quando as variáveis de ambiente do provedor
 * não estão configuradas, responde HTTP 503 orientando o visitante a usar Pix manual.
 */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`pay-create:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Muitas tentativas. Aguarde ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const provider = getPaymentProvider();
  if (!provider.isConfigured()) {
    return NextResponse.json(
      {
        error:
          "O pagamento Pix automático ainda não foi habilitado neste ambiente. Use a opção Pix manual!",
        configured: false,
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const parsed = contributionCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  if (parsed.data.website) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  let resolvedRoomId = parsed.data.roomId || null;
  let description = "Contribuição — Meu Cantinho, Meu Lar";

  if (parsed.data.itemId) {
    const item = await prisma.item.findUnique({ where: { id: parsed.data.itemId } });
    if (!item) return NextResponse.json({ error: "Item não encontrado." }, { status: 404 });
    resolvedRoomId = item.roomId;
    description = `Presente: ${item.name} — Meu Cantinho, Meu Lar`;
  } else if (resolvedRoomId) {
    const room = await prisma.room.findUnique({ where: { id: resolvedRoomId } });
    if (!room) return NextResponse.json({ error: "Cômodo não encontrado." }, { status: 404 });
    description = `Cômodo: ${room.name} — Meu Cantinho, Meu Lar`;
  }

  const contribution = await prisma.contribution.create({
    data: {
      roomId: resolvedRoomId,
      itemId: parsed.data.itemId || null,
      donorName: parsed.data.donorName,
      donorEmail: parsed.data.donorEmail || null,
      message: parsed.data.message || null,
      publishMessage: parsed.data.publishMessage,
      amountCents: parsed.data.amountCents,
      method: "INTEGRATED_PIX",
      status: "PENDING_PAYMENT",
      providerName: provider.name,
    },
  });

  try {
    const charge = await provider.createPixCharge({
      contributionId: contribution.id,
      amountCents: contribution.amountCents,
      description,
      payerName: contribution.donorName,
      payerEmail: contribution.donorEmail || undefined,
    });

    await prisma.contribution.update({
      where: { id: contribution.id },
      data: {
        providerPaymentId: charge.providerPaymentId,
        pixPayload: charge.pixPayload,
        pixQrCodeBase64: charge.pixQrCodeBase64,
        expiresAt: charge.expiresAt,
      },
    });

    if (parsed.data.publishMessage && parsed.data.message && parsed.data.message.length >= 5) {
      await prisma.guestMessage.create({
        data: {
          authorName: parsed.data.donorName,
          content: parsed.data.message,
          accentColor: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)],
          consentGiven: true,
          status: "PENDING",
        },
      });
    }

    return NextResponse.json(
      {
        contributionId: contribution.id,
        status: "PENDING_PAYMENT",
        pixPayload: charge.pixPayload,
        pixQrCodeBase64: charge.pixQrCodeBase64,
        expiresAt: charge.expiresAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    await prisma.contribution.update({
      where: { id: contribution.id },
      data: {
        status: "CANCELLED",
        adminNote: error instanceof Error ? error.message : "Erro ao criar cobrança.",
      },
    });
    return NextResponse.json(
      { error: "Não foi possível gerar a cobrança agora. Tente novamente ou use o Pix manual." },
      { status: 502 }
    );
  }
}
