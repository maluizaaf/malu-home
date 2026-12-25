import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { NOTE_COLORS } from "@/lib/format";
import { getApprovedGuestMessages } from "@/lib/queries";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { guestMessageCreateSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const wantAll = url.searchParams.get("all") === "1";

  if (wantAll) {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Acesso restrito." }, { status: 401 });
    }
    const messages = await prisma.guestMessage.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ messages });
  }

  const messages = await getApprovedGuestMessages(30);
  return NextResponse.json({ messages });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`message:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Aguarde ${limit.retryAfterSec}s para enviar outro recadinho.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const parsed = guestMessageCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Verifique sua mensagem." },
      { status: 400 }
    );
  }

  if (parsed.data.website) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const accentColor = NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
  const msg = await prisma.guestMessage.create({
    data: {
      authorName: parsed.data.authorName || null,
      content: parsed.data.content,
      accentColor,
      consentGiven: true,
      status: "PENDING",
    },
  });

  return NextResponse.json(
    {
      id: msg.id,
      message: "Recadinho recebido com muito carinho! Ele aparecerá no mural assim que for aprovado.",
    },
    { status: 201 }
  );
}
