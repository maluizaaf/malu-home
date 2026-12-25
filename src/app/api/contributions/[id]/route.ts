import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { contributionAdminUpdateSchema } from "@/lib/validation";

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

  const parsed = contributionAdminUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  const existing = await prisma.contribution.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Contribuição não encontrada." }, { status: 404 });
  }

  const contribution = await prisma.contribution.update({
    where: { id },
    data: {
      status: parsed.data.status,
      adminNote: parsed.data.adminNote ?? existing.adminNote,
      confirmedAt:
        parsed.data.status === "CONFIRMED"
          ? existing.confirmedAt ?? new Date()
          : parsed.data.status === "PENDING_CONFIRMATION" || parsed.data.status === "PENDING_PAYMENT"
          ? null
          : existing.confirmedAt,
    },
  });

  return NextResponse.json({ contribution });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { id } = await context.params;
  const existing = await prisma.contribution.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Contribuição não encontrada." }, { status: 404 });
  }

  await prisma.contribution.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
