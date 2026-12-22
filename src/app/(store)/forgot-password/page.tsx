"use client";

import Link from "next/link";
import { useState } from "react";
import { forgotPasswordAction } from "@/app/actions/auth";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [devUrl, setDevUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setDevUrl(null);
    setIsPending(true);
    const result = await forgotPasswordAction(new FormData(e.currentTarget));
    setIsPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage(result.message ?? "Revisa tu correo.");
    setDevUrl(result.devResetUrl ?? null);
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center bg-brand-surface px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-brand-surface-alt bg-white p-8 shadow-xl">
        <h1 className="font-serif text-2xl font-bold text-brand-primary">Recuperar contraseña</h1>
        <p className="mt-1 text-sm text-muted">Te enviaremos un enlace para restablecerla.</p>

        {error && <div role="alert" className="mt-5 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {message && <div className="mt-5 rounded-lg border border-green-100 bg-green-50 p-3 text-sm text-green-800">{message}</div>}
        {devUrl && (
          <div className="mt-4 rounded-lg border border-brand-gold/30 bg-brand-gold/10 p-3 text-xs text-brand-gold-dark">
            <p className="font-semibold">Modo desarrollo (sin proveedor de correo):</p>
            <Link href={devUrl} className="mt-1 block break-all font-medium underline">{devUrl}</Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="w-full rounded-xl border border-brand-surface-alt px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-brand-primary py-3 font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50"
          >
            {isPending ? "Enviando…" : "Enviar enlace"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          <Link href="/login" className="font-medium text-brand-primary hover:underline">Volver a iniciar sesión</Link>
        </p>
      </div>
    </div>
  );
}
