import { NextResponse } from "next/server";
import { buildPixBrCode, generatePixQrDataUrl } from "@/lib/pix";
import { getPublicSettings } from "@/lib/queries";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const amountParam = Number(url.searchParams.get("amountCents") || "0");
  const amountCents = Number.isFinite(amountParam) && amountParam >= 100 && amountParam <= 10_000_000
    ? Math.round(amountParam)
    : undefined;

  const settings = await getPublicSettings();
  if (!settings.pixConfigured) {
    return NextResponse.json({
      configured: false,
      payload: "",
      qrDataUrl: null,
      customQrUrl: null,
    });
  }

  if (settings.pixCustomQrUrl && !settings.pixKey) {
    return NextResponse.json({
      configured: true,
      payload: settings.pixCustomPayload,
      qrDataUrl: null,
      customQrUrl: settings.pixCustomQrUrl,
    });
  }

  const payload =
    settings.pixCustomPayload && !amountCents
      ? settings.pixCustomPayload
      : settings.pixKey
      ? buildPixBrCode({
          pixKey: settings.pixKey,
          merchantName: settings.pixMerchantName,
          merchantCity: settings.pixMerchantCity,
          amountCents,
        })
      : settings.pixCustomPayload;

  const qrDataUrl = payload ? await generatePixQrDataUrl(payload) : null;

  return NextResponse.json({
    configured: true,
    payload,
    qrDataUrl,
    customQrUrl: settings.pixCustomQrUrl || null,
  });
}
