"use server";

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { db } from "./db";

const COOKIE_NAME = "fr_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function getSecret(): Uint8Array {
  const value = process.env.NEXTAUTH_SECRET;
  if (!value || value.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("NEXTAUTH_SECRET debe estar configurado con al menos 16 caracteres.");
    }
    return new TextEncoder().encode("dev-only-insecure-secret-change-me");
  }
  return new TextEncoder().encode(value);
}

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export async function signSession(user: SessionUser): Promise<string> {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifySession(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (
      typeof payload.id !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.role !== "string" ||
      typeof payload.name !== "string"
    ) {
      return null;
    }
    return { id: payload.id, name: payload.name, email: payload.email, role: payload.role };
  } catch {
    return null;
  }
}

// Marcar como Server Action para asegurar que cookies() se llama en contexto de servidor
export async function getSession(): Promise<SessionUser | null> {
  "use server";
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}

// Marcar como Server Action
export async function setSessionCookie(token: string): Promise<void> {
  "use server";
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

// Marcar como Server Action
export async function clearSessionCookie(): Promise<void> {
  "use server";
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function requireAuth(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");
  return session;
}

export async function requireAdmin(): Promise<SessionUser> {
  const session = await requireAuth();
  if (session.role !== "ADMIN") throw new Error("FORBIDDEN");
  return session;
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  return db.user.findUnique({ where: { id: session.id } });
}

export async function hashPassword(password: string): Promise<string> {
  return await import("bcryptjs").then(({ default: bcrypt }) => bcrypt.hash(password, 12));
}

export async function comparePassword(plain: string, hash: string): Promise<boolean> {
  return await import("bcryptjs").then(({ default: bcrypt }) => bcrypt.compare(plain, hash));
}

export async function findUserByEmail(email: string) {
  return db.user.findUnique({ where: { email: email.toLowerCase().trim() } });
}

export async function auditLog({
  userId,
  action,
  entity,
  entityId,
  details,
}: {
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: string;
}) {
  try {
    await db.auditLog.create({ data: { userId, action, entity, entityId, details } });
  } catch {
    // Audit logging must never break the main operation.
  }
}

export async function hashResetToken(token: string): Promise<string> {
  return await Promise.resolve(createHash("sha256").update(token).digest("hex"));
}
