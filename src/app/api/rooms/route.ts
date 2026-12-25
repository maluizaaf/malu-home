import { NextResponse } from "next/server";
import { getCurrentAdmin, requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/format";
import { getRoomsWithStats } from "@/lib/queries";
import { roomSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const wantAll = url.searchParams.get("all") === "1";

  if (wantAll) {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Acesso restrito." }, { status: 401 });
    }
    const rooms = await getRoomsWithStats(true);
    return NextResponse.json({ rooms });
  }

  const rooms = await getRoomsWithStats(false);
  return NextResponse.json({ rooms });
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

  const parsed = roomSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  const slug = parsed.data.slug || slugify(parsed.data.name);
  const existing = await prisma.room.findUnique({ where: { slug } });
  if (existing) {
    return NextResponse.json(
      { error: "Já existe um cômodo com esse identificador (slug)." },
      { status: 409 }
    );
  }

  const room = await prisma.room.create({
    data: {
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      imageUrl: parsed.data.imageUrl,
      accentColor: parsed.data.accentColor,
      iconKey: parsed.data.iconKey,
      goalCents: parsed.data.goalCents,
      sortOrder: parsed.data.sortOrder,
      isActive: parsed.data.isActive,
    },
  });

  return NextResponse.json({ room }, { status: 201 });
}
