"use server";

import { contactSchema } from "@/lib/validations";
import { db } from "@/lib/db";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export type ContactResult =
  | { ok: true; message: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

export async function contactAction(formData: FormData): Promise<ContactResult> {
  // Honeypot: bots fill hidden fields, humans do not.
  if (String(formData.get("website") ?? "").trim() !== "") {
    return { ok: true, message: "Mensaje enviado." };
  }

  const ip = await clientIp();
  if (!rateLimit(`contact:${ip}`, 5, 60 * 60 * 1000).ok) {
    return { ok: false, error: "Demasiados mensajes. Espera un momento antes de volver a intentarlo." };
  }

  const parsed = contactSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, error: "Revisa los datos del formulario.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  await db.contactMessage.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      subject: parsed.data.subject || null,
      message: parsed.data.message,
    },
  });

  return { ok: true, message: "Mensaje recibido. Te responderemos lo antes posible." };
}
