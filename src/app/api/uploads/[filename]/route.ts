import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { readDonationPhoto } from "@/lib/uploads";

type RouteContext = { params: Promise<{ filename: string }> };

/**
 * Entrega autenticada das fotos enviadas em ofertas de doação física.
 * Mantém a privacidade dos doadores fora do diretório público.
 */
export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { filename } = await context.params;
  const file = await readDonationPhoto(filename);
  if (!file) {
    return NextResponse.json({ error: "Imagem não encontrada." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.mimeType,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
