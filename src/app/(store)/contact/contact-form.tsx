"use client";

import { useState } from "react";
import { contactAction } from "@/app/actions/contact";
import { CheckCircle2, Send } from "lucide-react";

export function ContactForm() {
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setPending(true);
    setFeedback(null);
    setFieldErrors({});
    const result = await contactAction(new FormData(form));
    setPending(false);
    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      setFieldErrors(result.fieldErrors ?? {});
      return;
    }
    setFeedback({ type: "ok", text: result.message });
    form.reset();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-lg border p-3 text-sm ${
            feedback.type === "ok"
              ? "border-green-100 bg-green-50 text-green-800"
              : "border-red-100 bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "ok" && <CheckCircle2 className="h-4 w-4" />}
          {feedback.text}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre" name="name" required error={fieldErrors.name?.[0]} />
        <Field label="Correo electrónico" name="email" type="email" required error={fieldErrors.email?.[0]} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Teléfono (opcional)" name="phone" type="tel" error={fieldErrors.phone?.[0]} />
        <Field label="Asunto (opcional)" name="subject" error={fieldErrors.subject?.[0]} />
      </div>
      <div>
        <label htmlFor="message" className="mb-1 block text-sm font-medium text-brand-primary">Mensaje</label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          aria-invalid={Boolean(fieldErrors.message?.[0])}
          className={`w-full rounded-xl border px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30 ${
            fieldErrors.message?.[0] ? "border-red-400" : "border-brand-surface-alt"
          }`}
        />
        {fieldErrors.message?.[0] && <p className="mt-1 text-xs text-red-600">{fieldErrors.message[0]}</p>}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary py-3 font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50"
      >
        <Send className="h-4 w-4" /> {pending ? "Enviando…" : "Enviar mensaje"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-brand-primary">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30 ${
          error ? "border-red-400" : "border-brand-surface-alt"
        }`}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
