import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { guestMessageAdminUpdateSchema } from "@/lib/validation";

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

  const parsed = guestMessageAdminUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status inválido." }, { status: 400 });
  }

  const existing = await prisma.guestMessage.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Mensagem não encontrada." }, { status: 404 });
  }

  const msg = await prisma.guestMessage.update({
    where: { id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ message: msg });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { id } = await context.params;
  await prisma.guestMessage.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}
