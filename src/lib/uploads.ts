import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export class UploadError extends Error {}

const MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: ".jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/png": { ext: ".png", magic: (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) },
  "image/webp": {
    ext: ".webp",
    magic: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP",
  },
  "image/avif": { ext: ".avif", magic: (b) => b.subarray(4, 12).toString().includes("ftypavif") },
};

/**
 * Stores an uploaded image. Uses Cloudinary when configured (production),
 * otherwise writes to public/uploads (development).
 * Validates MIME type, size and file signature before writing.
 */
export async function saveImageUpload(file: File, folder = "products"): Promise<string> {
  if (!file || typeof file === "string" || file.size === 0) {
    throw new UploadError("Selecciona una imagen válida.");
  }
  if (file.size > MAX_BYTES) {
    throw new UploadError("La imagen supera el límite de 5 MB.");
  }
  const type = ALLOWED[file.type];
  if (!type) {
    throw new UploadError("Formato no permitido. Usa JPG, PNG, WebP o AVIF.");
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!type.magic(buffer)) {
    throw new UploadError("El archivo no es una imagen válida.");
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (cloudName && apiKey && apiSecret) {
    return uploadToCloudinary(buffer, file.type, folder, { cloudName, apiKey, apiSecret });
  }

  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(dir, { recursive: true });
  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}${type.ext}`;
  await writeFile(path.join(dir, filename), buffer);
  return `/uploads/${folder}/${filename}`;
}

async function uploadToCloudinary(
  buffer: Buffer,
  mime: string,
  folder: string,
  creds: { cloudName: string; apiKey: string; apiSecret: string },
): Promise<string> {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHash("sha1")
    .update(`folder=${folder}&timestamp=${timestamp}${creds.apiSecret}`)
    .digest("hex");

  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(buffer)], { type: mime }));
  form.append("api_key", creds.apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${creds.cloudName}/image/upload`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    throw new UploadError("No se pudo subir la imagen al almacenamiento en la nube.");
  }
  const data = (await res.json()) as { secure_url?: string };
  if (!data.secure_url) throw new UploadError("Respuesta inválida del almacenamiento de imágenes.");
  return data.secure_url;
}
