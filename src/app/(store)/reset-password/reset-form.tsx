"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { resetPasswordAction } from "@/app/actions/auth";

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsPending(true);
    const formData = new FormData(e.currentTarget);
    formData.set("token", token);
    const result = await resetPasswordAction(formData);
    setIsPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage(result.message ?? "Contraseña actualizada.");
    if (result.redirectTo) setTimeout(() => router.push(result.redirectTo!), 1200);
  }

  if (!token) {
    return (
      <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4">
        <div className="max-w-md rounded-2xl border border-brand-surface-alt bg-white p-8 text-center shadow-xl">
          <h1 className="font-serif text-2xl font-bold text-brand-primary">Enlace inválido</h1>
          <p className="mt-2 text-sm text-muted">Falta el token de recuperación.</p>
          <Link href="/forgot-password" className="mt-5 inline-block rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white">
            Solicitar uno nuevo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center bg-brand-surface px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-brand-surface-alt bg-white p-8 shadow-xl">
        <h1 className="font-serif text-2xl font-bold text-brand-primary">Nueva contraseña</h1>
        <p className="mt-1 text-sm text-muted">Elige una contraseña segura de al menos 8 caracteres.</p>

        {error && <div role="alert" className="mt-5 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {message && <div className="mt-5 rounded-lg border border-green-100 bg-green-50 p-3 text-sm text-green-800">{message}</div>}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">Contraseña</label>
            <input id="password" name="password" type="password" required autoComplete="new-password" className="w-full rounded-xl border border-brand-surface-alt px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30" />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="mb-1 block text-sm font-medium">Confirmar contraseña</label>
            <input id="confirmPassword" name="confirmPassword" type="password" required autoComplete="new-password" className="w-full rounded-xl border border-brand-surface-alt px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30" />
          </div>
          <button type="submit" disabled={isPending} className="w-full rounded-xl bg-brand-primary py-3 font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50">
            {isPending ? "Guardando…" : "Guardar contraseña"}
          </button>
        </form>
      </div>
    </div>
  );
}
