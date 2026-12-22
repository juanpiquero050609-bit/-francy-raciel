"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerAction } from "@/app/actions/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setIsPending(true);
    const result = await registerAction(new FormData(e.currentTarget));
    setIsPending(false);
    if (!result.ok) {
      setError(result.error);
      setFieldErrors(result.fieldErrors ?? {});
      return;
    }
    router.push(result.redirectTo ?? "/");
    router.refresh();
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center bg-brand-surface px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-brand-surface-alt bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand-mark.svg" alt="FRANCY & RACIEL" className="mx-auto h-14 w-14" />
          <h1 className="mt-4 font-serif text-2xl font-bold text-brand-primary">Crear cuenta</h1>
          <p className="text-sm text-muted">Únete a FRANCY &amp; RACIEL</p>
        </div>

        {error && (
          <div role="alert" className="mb-5 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Nombre" name="name" autoComplete="given-name" required error={fieldErrors.name?.[0]} />
            <Field label="Apellidos" name="lastName" autoComplete="family-name" error={fieldErrors.lastName?.[0]} />
          </div>
          <Field label="Correo electrónico" name="email" type="email" autoComplete="email" required error={fieldErrors.email?.[0]} />
          <Field label="Teléfono" name="phone" type="tel" autoComplete="tel" error={fieldErrors.phone?.[0]} />
          <Field label="Contraseña" name="password" type="password" autoComplete="new-password" required error={fieldErrors.password?.[0]} />
          <Field label="Confirmar contraseña" name="confirmPassword" type="password" autoComplete="new-password" required error={fieldErrors.confirmPassword?.[0]} />
          <p className="text-xs text-muted">Mínimo 8 caracteres. Usa una combinación de letras, números y símbolos.</p>
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-brand-primary py-3 font-semibold text-white transition-colors hover:bg-brand-primary-dark disabled:opacity-50"
          >
            {isPending ? "Creando cuenta…" : "Crear cuenta"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-medium text-brand-primary hover:underline">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  autoComplete,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30 ${
          error ? "border-red-400" : "border-brand-surface-alt"
        }`}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
