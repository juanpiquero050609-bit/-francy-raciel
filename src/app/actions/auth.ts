"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  profileSchema,
  changePasswordSchema,
  addressSchema,
} from "@/lib/validations";
import {
  hashPassword,
  comparePassword,
  findUserByEmail,
  signSession,
  setSessionCookie,
  clearSessionCookie,
  auditLog,
  requireAuth,
  hashResetToken,
} from "@/lib/auth";
import { db } from "@/lib/db";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export type AuthResult =
  | { ok: true; message?: string; redirectTo?: string; devResetUrl?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

function safeCallback(value: FormDataEntryValue | null): string {
  const raw = typeof value === "string" ? value : "";
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/";
}

export async function registerAction(formData: FormData): Promise<AuthResult> {
  const ip = await clientIp();
  if (!rateLimit(`register:${ip}`, 10, 60 * 60 * 1000).ok) {
    return { ok: false, error: "Demasiados intentos. Espera antes de volver a intentarlo." };
  }

  const parsed = registerSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, error: "Revisa los datos del formulario.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { name, lastName, email, password, phone } = parsed.data;
  const existing = await findUserByEmail(email);
  if (existing) {
    return { ok: false, error: "Ya existe una cuenta con ese correo.", fieldErrors: { email: ["El correo ya está registrado"] } };
  }

  const passwordHash = await hashPassword(password);

  const user = await db.user.create({
    data: {
      name,
      lastName: lastName || null,
      email,
      passwordHash,
      phone: phone || null,
      role: "CUSTOMER",
    },
    select: { id: true, name: true, email: true, role: true },
  });

  await setSessionCookie(await signSession(user));
  await auditLog({ userId: user.id, action: "USER_REGISTER", entity: "User", entityId: user.id, details: "Nuevo cliente registrado" });
  return { ok: true, redirectTo: "/" };
}

export async function loginAction(formData: FormData): Promise<AuthResult> {
  const ip = await clientIp();
  if (!rateLimit(`login:${ip}`, 12, 15 * 60 * 1000).ok) {
    return { ok: false, error: "Demasiados intentos de inicio de sesión. Espera unos minutos." };
  }

  const parsed = loginSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, error: "Revisa los datos.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { email, password } = parsed.data;
  const user = await db.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!user) {
    return { ok: false, error: "Correo o contraseña incorrectos." };
  }
  if (!(await comparePassword(password, user.passwordHash))) {
    return { ok: false, error: "Correo o contraseña incorrectos." };
  }

  await setSessionCookie(await signSession(user));
  await auditLog({ userId: user.id, action: "USER_LOGIN", entity: "User", entityId: user.id, details: "Inicio de sesión" });
  return { ok: true, redirectTo: "/" };
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/");
}

export async function forgotPasswordAction(formData: FormData): Promise<AuthResult> {
  const ip = await clientIp();
  if (!rateLimit(`forgot:${ip}`, 5, 60 * 60 * 1000).ok) {
    return { ok: false, error: "Demasiados intentos. Espera antes de volver a intentarlo." };
  }
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, error: "Ingresa un correo válido.", fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const user = await findUserByEmail(parsed.data.email);
  if (user) {
    const token = await hashResetToken(user.id);
    const resetUrl = `${process.env.APP_URL}/reset-password?token=${token}`;
    console.info(`[password-reset] ${user.email}: ${resetUrl}`);
  }

  return {
    ok: true,
    message: "Si el correo existe, recibirás instrucciones para restablecer tu contraseña.",
    devResetUrl: undefined,
  };
}

export async function resetPasswordAction(formData: FormData): Promise<AuthResult> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, error: "Revisa los datos.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const { token, password } = parsed.data;
  const user = await db.user.findFirst({
    where: { resetToken: await hashResetToken(token), resetTokenExp: { gt: new Date() } },
  });
  if (!user) {
    return { ok: false, error: "El enlace no es válido o ha expirado. Solicita uno nuevo." };
  }
  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(password), resetToken: null, resetTokenExp: null },
  });
  await auditLog({ userId: user.id, action: "PASSWORD_RESET", entity: "User", entityId: user.id });
  return { ok: true, message: "Contraseña actualizada. Ya puedes iniciar sesión.", redirectTo: "/login" };
}

export async function updateProfileAction(formData: FormData): Promise<AuthResult> {
  const session = await requireAuth();
  const parsed = profileSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, error: "Revisa los datos.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;
  const user = await db.user.update({
    where: { id: session.id },
    data: {
      name: d.name,
      lastName: d.lastName || null,
      phone: d.phone || null,
      address: d.address || null,
      city: d.city || null,
      postalCode: d.postalCode || null,
    },
  });
  await setSessionCookie(
    await signSession({ id: user.id, name: user.name, email: user.email, role: user.role }),
  );
  await auditLog({ userId: user.id, action: "PROFILE_UPDATE", entity: "User", entityId: user.id });
  revalidatePath("/account");
  return { ok: true, message: "Datos actualizados." };
}

export async function changePasswordAction(formData: FormData): Promise<AuthResult> {
  const session = await requireAuth();
  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, error: "Revisa los datos.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const user = await db.user.findUnique({ where: { id: session.id } });
  if (!user) return { ok: false, error: "Usuario no encontrado." };
  if (!(await comparePassword(parsed.data.currentPassword, user.passwordHash))) {
    return { ok: false, error: "La contraseña actual no es correcta.", fieldErrors: { currentPassword: ["Contraseña incorrecta"] } };
  }
  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(parsed.data.newPassword) },
  });
  await auditLog({ userId: user.id, action: "PASSWORD_CHANGE", entity: "User", entityId: user.id });
  return { ok: true, message: "Contraseña actualizada." };
}

export async function updateAddressAction(formData: FormData): Promise<AuthResult> {
  const session = await requireAuth();
  const parsed = addressSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, error: "Revisa los datos.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;
  await db.user.update({
    where: { id: session.id },
    data: {
      phone: d.phone || null,
      address: d.address,
      city: d.city,
      postalCode: d.postalCode,
    },
  });
  await auditLog({ userId: session.id, action: "ADDRESS_UPDATE", entity: "User", entityId: session.id });
  revalidatePath("/account");
  return { ok: true, message: "Dirección actualizada." };
}