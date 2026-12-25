import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { donationAdminUpdateSchema } from "@/lib/validation";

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

  const parsed = donationAdminUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Dados inválidos." },
      { status: 400 }
    );
  }

  const existing = await prisma.donationOffer.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Oferta de doação não encontrada." }, { status: 404 });
  }

  const nextStatus = parsed.data.status;

  // Atualiza doação e status do item de forma atômica para evitar ofertas duplicadas
  const donation = await prisma.$transaction(async (tx) => {
    const updated = await tx.donationOffer.update({
      where: { id },
      data: {
        status: nextStatus,
        adminNote: parsed.data.adminNote ?? existing.adminNote,
      },
    });

    if (nextStatus === "APPROVED") {
      await tx.item.update({
        where: { id: existing.itemId },
        data: { status: "RESERVED" },
      });
    } else if (nextStatus === "RECEIVED") {
      await tx.item.update({
        where: { id: existing.itemId },
        data: { status: "RECEIVED" },
      });
    } else if (nextStatus === "REJECTED" && (existing.status === "APPROVED" || existing.status === "RECEIVED")) {
      const otherActive = await tx.donationOffer.count({
        where: {
          itemId: existing.itemId,
          id: { not: id },
          status: { in: ["APPROVED", "RECEIVED"] },
        },
      });
      if (otherActive === 0) {
        await tx.item.update({
          where: { id: existing.itemId },
          data: { status: "AVAILABLE" },
        });
      }
    }

    return updated;
  });

  return NextResponse.json({ donation });
}
