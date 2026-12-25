import QRCode from "qrcode";

function emvField(id: string, value: string): string {
  const length = value.length.toString().padStart(2, "0");
  return `${id}${length}${value}`;
}

function sanitizeAscii(text: string, maxLength: number): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, "")
    .trim()
    .toUpperCase()
    .slice(0, maxLength);
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export interface PixBrCodeInput {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amountCents?: number;
  txId?: string;
}

/**
 * Gera um payload BR Code (Pix Copia e Cola estático) seguindo o padrão EMVCo/BCB.
 */
export function buildPixBrCode(input: PixBrCodeInput): string {
  const key = input.pixKey.trim();
  if (!key) return "";

  const name = sanitizeAscii(input.merchantName || "MEU CANTINHO", 25) || "MEU CANTINHO";
  const city = sanitizeAscii(input.merchantCity || "SAO PAULO", 15) || "SAO PAULO";
  const txId =
    (input.txId || "***")
      .replace(/[^A-Za-z0-9]/g, "")
      .slice(0, 25) || "***";

  const merchantAccountInfo = emvField("00", "BR.GOV.BCB.PIX") + emvField("01", key);
  const parts = [
    emvField("00", "01"),
    emvField("26", merchantAccountInfo),
    emvField("52", "0000"),
    emvField("53", "986"),
  ];

  if (input.amountCents && input.amountCents > 0) {
    parts.push(emvField("54", (input.amountCents / 100).toFixed(2)));
  }

  parts.push(
    emvField("58", "BR"),
    emvField("59", name),
    emvField("60", city),
    emvField("62", emvField("05", txId)),
    "6304"
  );

  const withoutCrc = parts.join("");
  return withoutCrc + crc16Ccitt(withoutCrc);
}

export async function generatePixQrDataUrl(payload: string): Promise<string | null> {
  if (!payload.trim()) return null;
  try {
    return await QRCode.toDataURL(payload, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 320,
      color: {
        dark: "#2D232E",
        light: "#FFFFFF",
      },
    });
  } catch {
    return null;
  }
}
