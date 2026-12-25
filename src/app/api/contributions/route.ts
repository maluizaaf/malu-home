import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NOTE_COLORS } from "@/lib/format";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contributionCreateSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const url = new URL(request.url);
  const status = url.searchParams.get("status");

  const contributions = await prisma.contribution.findMany({
    where: status && status !== "ALL" ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      room: { select: { id: true, name: true, slug: true } },
      item: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({ contributions });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`contribution:${ip}`, 15, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Muitas solicitações seguidas. Tente novamente em ${limit.retryAfterSec}s.` },
      { status: 429 }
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
      { error: parsed.error.issues[0]?.message || "Verifique os campos preenchidos." },
      { status: 400 }
    );
  }

  // Honeypot anti-spam
  if (parsed.data.website) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  let resolvedRoomId = parsed.data.roomId || null;
  if (parsed.data.itemId) {
    const item = await prisma.item.findUnique({ where: { id: parsed.data.itemId } });
    if (!item) {
      return NextResponse.json({ error: "Item não encontrado." }, { status: 404 });
    }
    resolvedRoomId = item.roomId;
  } else if (resolvedRoomId) {
    const room = await prisma.room.findUnique({ where: { id: resolvedRoomId } });
    if (!room) {
      return NextResponse.json({ error: "Cômodo não encontrado." }, { status: 404 });
    }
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
      method: "MANUAL_PIX",
      status: "PENDING_CONFIRMATION",
    },
  });

  // Se o visitante autorizou publicar a mensagem, ela entra na fila de moderação do mural (PENDING)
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
      contribution: {
        id: contribution.id,
        status: contribution.status,
        amountCents: contribution.amountCents,
      },
      message:
        "Contribuição registrada como pendente de confirmação! Assim que o Pix cair, o progresso da casa será atualizado.",
    },
    { status: 201 }
  );
}
