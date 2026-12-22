import { db } from "@/lib/db";
import { getSession, signSession, auditLog } from "@/lib/auth";
import { redirect } from "next/navigation";

/**
 * Inicia el flujo de OAuth de Google.
 * Redirige al usuario a la página de consentimiento de Google.
 */
export async function googleLogin(): Promise<void> {
  // Redirigir a la ruta de callback de NextAuth para Google
  // NextAuth se encargará de llevar al usuario a Google y regresar
  redirect("/api/auth/signin/google");
}

/**
 * Maneja el callback de Google después de que el usuario autoriza.
 * Crea o encuentra el usuario en nuestra base de datos y crea nuestra sesión JWT.
 */
export async function googleCallback(formData: FormData): Promise<void> {
  // Obtener el perfil de Google del formData
  const googleId = formData.get("googleId") as string;
  const googleName = formData.get("googleName") as string;
  const googleEmail = formData.get("googleEmail") as string;

  if (!googleEmail) {
    redirect("/login?error=google_email_missing");
  }

  // Buscar o crear usuario en nuestra base de datos con el email de Google
  let user = await db.user.findUnique({
    where: { email: googleEmail },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!user) {
    // Crear nuevo usuario con datos de Google
    user = await db.user.create({
      data: {
        name: googleName || googleEmail.split("@")[0],
        email: googleEmail,
        // Usuario nuevo sin contraseña inicial - pueden restablecer después
        passwordHash: "",
        role: "CUSTOMER",
        isActive: true,
      },
      select: { id: true, name: true, email: true, role: true }
    });
    await auditLog({ userId: user.id, action: "GOOGLE_SIGNUP", entity: "User", entityId: user.id, details: "Registro con Google" });
  } else {
    // Usuario existente, actualizar nombre si es diferente
    if (user.name !== googleName) {
      await db.user.update({ where: { id: user.id }, data: { name: googleName } });
    }
    await auditLog({ userId: user.id, action: "GOOGLE_LOGIN", entity: "User", entityId: user.id, details: "Login con Google" });
  }

  // Crear nuestra sesión JWT personalizada
  await signSession({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  // Redirigir al inicio
  redirect("/");
}
