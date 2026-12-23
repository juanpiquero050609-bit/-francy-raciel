"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { loginAction } from "@/app/actions/auth";
import { googleLogin } from "@/app/actions/google-auth";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // AbortController para cancelar la petición si el componente se desmonta
  const abortControllerRef = { current: null };

  useEffect(() => {
    abortControllerRef.current = new AbortController();
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsPending(true);

    // Reset abort controller para esta nueva submitt
    abortControllerRef.current = new AbortController();

    const formData = new FormData(e.currentTarget);
    formData.set("callbackUrl", callbackUrl);

    try {
      const result = await loginAction(formData, {
        signal: abortControllerRef.current.signal,
      });

      // Si el aborte ocurrió (componente desmontado), no actualizar estado
      if (abortControllerRef.current.signal.aborted) {
        setIsPending(false);
        return;
      }

      if (!result.ok) {
        setError(result.error);
        setIsPending(false);
        return;
      }

      // Login exitoso - redirigir
      router.push(result.redirectTo ?? "/");
      router.refresh();
    } catch (err) {
      // Manejar error abortado (componente desmontado)
      if (err instanceof DOMException && err.name === "AbortError") {
        // Componente desmontado, ignorar silenciosamente
        return;
      }
      console.error("Login error:", err);
      setError("Error al iniciar sesión. Por favor, inténtalo de nuevo.");
      setIsPending(false);
    }
  }

  // Limpiar aborte al desmontar componente
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center bg-brand-surface px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border brand-surface-alt bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand-mark.svg" alt="FRANCY & RACIEL" className="mx-auto h-14 w-14" />
          <h1 className="mt-4 font-serif text-2xl font-bold text-brand-primary">Iniciar sesión</h1>
          <p className="text-sm text-muted">Accede a tu cuenta</p>
        </div>

        {error && (
          <div role="alert" className="mb-5 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="correo@ejemplo.com"
              required
              autoComplete="email"
              className="w-full rounded-xl border brand-surface-alt px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium">Contraseña</label>
              <Link href="/forgot-password" className="text-xs font-medium text-brand-primary hover:underline">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                className="w-full rounded-xl border brand-surface-alt px-3 py-3 pr-11 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-brand-primary py-3 font-semibold text-white transition-colors hover:bg-brand-primary-dark disabled:opacity-50"
          >
            {isPending ? "Ingresando…" : "Iniciar sesión"}
          </button>
        </form>

        <div className="mt-6 space-y-3">
          <p className="text-center text-sm text-muted">
            ¿No tienes cuenta?{" "}
            <Link href="/register" className="font-medium text-brand-primary hover:underline">Regístrate</Link>
          </p>
          <button
            type="button"
            onClick={() => googleLogin()}
            className="w-full rounded-xl border brand-primary bg-brand-primary/10 py-3 font-medium text-brand-primary hover:bg-brand-primary/20 transition-colors"
          >
            <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.31 15.06a1.97.97 0 0 0 .16-.82c0-.3.05-.61.14-.92.36.78-.08 1.83-.89 1.38a8.47 8.47 0 0 0-2.31-.61 7.96 7.96 0 0 0-1.87-1.29 7.91 7.91 0 0 0-1.28-1.85A1.96 1.96 0 0 0 7.21 6.53a1.99.99 0 0 0-.05-.35.97.97 0 0 0-.71.12C4.19 7.99.17 9.58.1 11.04c0 .4.1.69.38.92.36.78.96.9 1.93.53a6.6 6.6 0 0 0 1.16.45 6.68 6.68 0 0 0 .67-.97.97.97 0 0 0-.16-1.87c0-.3-.05-.61-.14-.92-.23-.69-.93-1.36-1.66-2.04a5.96 5.96 0 0 0-.44-.71 5.91 5.91 0 0 0-.73-.37 5.99 5.99 0 0 0-.29-.65 1.96 1.96 0 0 0-.09-.52 1.99 1.99 0 0 0-.05-.35 1.97 1.97 0 0 0-.13-.14A5.93 5.93 0 0 0 1.31 3.05a1.98 1.98 0 0 0-.03-.32.99.99 0 0 0-.01-.31c0-.66.27-1.29.76-1.78a11.83 11.83 0 0 1 1.18-.16 11.92 11.92 0 0 1 1.83.18 11.96 11.96 0 0 1 1.48 1.32 11.85 11.85 0 0 1 1.1 2.17 11.89 11.89 0 0 1 .37 1.25z"/>
            </svg>
            Continuar con Google
          </button>
        </div>
      </div>
    </div>
  );
}
