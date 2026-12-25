import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/format";
import { roomSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const parsed = roomSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  const existing = await prisma.room.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Cômodo não encontrado." }, { status: 404 });
  }

  const nextSlug =
    parsed.data.slug !== undefined
      ? slugify(parsed.data.slug)
      : undefined;

  if (nextSlug && nextSlug !== existing.slug) {
    const conflict = await prisma.room.findUnique({ where: { slug: nextSlug } });
    if (conflict) {
      return NextResponse.json({ error: "Slug já está em uso." }, { status: 409 });
    }
  }

  const room = await prisma.room.update({
    where: { id },
    data: {
      ...parsed.data,
      slug: nextSlug,
    },
  });

  return NextResponse.json({ room });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.room.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Cômodo não encontrado." }, { status: 404 });
  }

  await prisma.room.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
