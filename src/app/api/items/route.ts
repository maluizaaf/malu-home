import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { itemSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const roomId = url.searchParams.get("roomId");

  const items = await prisma.item.findMany({
    where: roomId ? { roomId } : undefined,
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      room: { select: { id: true, name: true, slug: true } },
    },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const parsed = itemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  const room = await prisma.room.findUnique({ where: { id: parsed.data.roomId } });
  if (!room) {
    return NextResponse.json({ error: "Cômodo selecionado não existe." }, { status: 404 });
  }

  const item = await prisma.item.create({
    data: {
      roomId: parsed.data.roomId,
      name: parsed.data.name,
      description: parsed.data.description || null,
      priceCents: parsed.data.priceCents,
      imageUrl: parsed.data.imageUrl || null,
      status: parsed.data.status,
      sortOrder: parsed.data.sortOrder,
    },
  });

  return NextResponse.json({ item }, { status: 201 });
}
