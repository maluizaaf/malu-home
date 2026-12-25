import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { saveDonationPhoto } from "@/lib/uploads";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const url = new URL(request.url);
  const status = url.searchParams.get("status");

  const donations = await prisma.donationOffer.findMany({
    where: status && status !== "ALL" ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      item: {
        select: {
          id: true,
          name: true,
          status: true,
          room: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  });

  return NextResponse.json({ donations });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`donation:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Muitas solicitações seguidas. Aguarde ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Não foi possível ler o formulário." }, { status: 400 });
  }

  // Honeypot anti-spam
  const website = String(formData.get("website") || "");
  if (website.trim()) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const itemId = String(formData.get("itemId") || "").trim();
  const donorName = String(formData.get("donorName") || "").trim();
  const donorContact = String(formData.get("donorContact") || "").trim();
  const conditionNotes = String(formData.get("conditionNotes") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const photoEntry = formData.get("photo");

  if (!itemId) {
    return NextResponse.json({ error: "Selecione o item que deseja doar." }, { status: 400 });
  }
  if (donorName.length < 2 || donorName.length > 80) {
    return NextResponse.json({ error: "Informe seu nome (mínimo 2 caracteres)." }, { status: 400 });
  }
  if (donorContact.length < 5 || donorContact.length > 140) {
    return NextResponse.json(
      { error: "Informe um e-mail ou telefone/WhatsApp para combinarmos a entrega." },
      { status: 400 }
    );
  }
  if (conditionNotes.length < 5 || conditionNotes.length > 500) {
    return NextResponse.json(
      { error: "Descreva brevemente o estado de conservação do item." },
      { status: 400 }
    );
  }
  if (message.length > 500) {
    return NextResponse.json(
      { error: "Mensagem adicional muito longa (máx. 500 caracteres)." },
      { status: 400 }
    );
  }

  const item = await prisma.item.findUnique({ where: { id: itemId } });
  if (!item) {
    return NextResponse.json({ error: "Item não encontrado." }, { status: 404 });
  }
  if (item.status === "RECEIVED" || item.status === "RESERVED") {
    return NextResponse.json(
      { error: "Este item já foi reservado ou recebido. Obrigada pelo carinho!" },
      { status: 409 }
    );
  }

  let photoFilename: string | null = null;
  if (photoEntry instanceof File && photoEntry.size > 0) {
    const saved = await saveDonationPhoto(photoEntry);
    if ("error" in saved) {
      return NextResponse.json({ error: saved.error }, { status: 400 });
    }
    photoFilename = saved.filename;
  }

  // Oferta nasce sempre PENDING: não altera status do item automaticamente
  const donation = await prisma.donationOffer.create({
    data: {
      itemId: item.id,
      donorName,
      donorContact,
      conditionNotes,
      message: message || null,
      photoFilename,
      status: "PENDING",
    },
  });

  return NextResponse.json(
    {
      donation: {
        id: donation.id,
        status: donation.status,
      },
      message:
        "Que gesto lindo! Sua oferta foi registrada como pendente. Vamos avaliar com carinho e entrar em contato pelo dado informado.",
    },
    { status: 201 }
  );
}
