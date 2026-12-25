import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getAdminOverview } from "@/lib/queries";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const overview = await getAdminOverview();
  return NextResponse.json(overview);
}
