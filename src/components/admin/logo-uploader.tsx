"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadLogoAction } from "@/app/actions/admin";
import { ImagePlus } from "lucide-react";

export function LogoUploader({ logoUrl }: { logoUrl: string }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const result = await uploadLogoAction(new FormData(e.currentTarget));
    setPending(false);
    setFeedback(result.ok ? { type: "ok", text: result.message ?? "Logotipo actualizado." } : { type: "error", text: result.error ?? "Error." });
    if (result.ok) router.refresh();
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      <h2 className="font-bold text-brand-primary">Logotipo</h2>
      <p className="mb-3 text-sm text-gray-500">Sube una imagen (se guarda en local o Cloudinary si está configurado).</p>
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoUrl || "/brand-mark.svg"} alt="Logotipo" className="h-full w-full object-contain" />
        </div>
        <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
          <input name="logo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required className="text-xs text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-xs file:font-medium" />
          <button type="submit" disabled={pending} className="flex items-center gap-1 rounded-lg bg-gray-900 px-3 py-2 text-xs font-semibold text-white hover:bg-gray-700 disabled:opacity-50">
            <ImagePlus className="h-3.5 w-3.5" /> {pending ? "Subiendo…" : "Subir"}
          </button>
        </form>
      </div>
      {feedback && <p className={`mt-2 text-xs ${feedback.type === "ok" ? "text-green-700" : "text-red-600"}`}>{feedback.text}</p>}
    </section>
  );
}
