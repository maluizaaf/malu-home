import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");
const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB
const SUPABASE_BUCKET = "donation-photos";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

function getSupabaseStorageConfig() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const secretKey =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !secretKey) return null;
  return { url, secretKey };
}

function hasValidMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

async function ensurePrivateBucket(url: string, secretKey: string) {
  await fetch(`${url}/storage/v1/bucket`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      apikey: secretKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: SUPABASE_BUCKET,
      name: SUPABASE_BUCKET,
      public: false,
    }),
  }).catch(() => {});
}

export async function saveDonationPhoto(
  file: File
): Promise<{ filename: string } | { error: string }> {
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return { error: "Formato não suportado. Envie uma foto JPG, PNG ou WEBP." };
  }
  if (file.size === 0 || file.size > MAX_FILE_BYTES) {
    return { error: "A imagem deve ter no máximo 4 MB." };
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!hasValidMagicBytes(bytes, file.type)) {
    return { error: "O arquivo enviado não parece ser uma imagem válida." };
  }

  const filename = `donation-${randomUUID()}${ext}`;
  const supabase = getSupabaseStorageConfig();

  if (supabase) {
    const uploadUrl = `${supabase.url}/storage/v1/object/${SUPABASE_BUCKET}/${filename}`;
    const headers = {
      Authorization: `Bearer ${supabase.secretKey}`,
      apikey: supabase.secretKey,
      "Content-Type": file.type,
      "x-upsert": "false",
    };

    let res = await fetch(uploadUrl, { method: "POST", headers, body: bytes });
    if (res.status === 400 || res.status === 404) {
      await ensurePrivateBucket(supabase.url, supabase.secretKey);
      res = await fetch(uploadUrl, { method: "POST", headers, body: bytes });
    }

    if (!res.ok) {
      return { error: "Não foi possível salvar a foto no armazenamento." };
    }
    return { filename };
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, filename), bytes);
  return { filename };
}

export async function readDonationPhoto(
  filename: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  if (!/^donation-[a-f0-9-]+\.(jpg|png|webp)$/.test(filename)) {
    return null;
  }

  const ext = path.extname(filename);
  const mimeType =
    ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";

  const supabase = getSupabaseStorageConfig();
  if (supabase) {
    try {
      const res = await fetch(
        `${supabase.url}/storage/v1/object/authenticated/${SUPABASE_BUCKET}/${filename}`,
        {
          headers: {
            Authorization: `Bearer ${supabase.secretKey}`,
            apikey: supabase.secretKey,
          },
        }
      );
      if (!res.ok) return null;
      const buffer = Buffer.from(await res.arrayBuffer());
      return { buffer, mimeType };
    } catch {
      return null;
    }
  }

  try {
    const filePath = path.join(UPLOAD_DIR, filename);
    const buffer = await readFile(filePath);
    return { buffer, mimeType };
  } catch {
    return null;
  }
}
