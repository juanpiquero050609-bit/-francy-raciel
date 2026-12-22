"use client";

import { useState } from "react";
import { updateProfileAction, changePasswordAction, updateAddressAction } from "@/app/actions/auth";

type Feedback = { type: "ok" | "error"; text: string } | null;

function Feedback({ feedback }: { feedback: Feedback }) {
  if (!feedback) return null;
  return (
    <div className={`rounded-lg border p-3 text-sm ${feedback.type === "ok" ? "border-green-100 bg-green-50 text-green-800" : "border-red-100 bg-red-50 text-red-700"}`}>
      {feedback.text}
    </div>
  );
}

export function ProfileForm({
  user,
}: {
  user: { name: string; lastName: string | null; phone: string | null; address: string | null; city: string | null; postalCode: string | null; email: string };
}) {
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const result = await updateProfileAction(new FormData(e.currentTarget));
    setPending(false);
    setFeedback(result.ok ? { type: "ok", text: result.message ?? "Guardado." } : { type: "error", text: result.error });
  }

  return (
    <section className="rounded-2xl border border-brand-surface-alt bg-white p-6">
      <h2 className="mb-1 font-serif text-xl font-bold text-brand-primary">Datos personales</h2>
      <p className="mb-5 text-sm text-muted">Actualiza tu información de contacto y entrega.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre" name="name" defaultValue={user.name} required />
          <Field label="Apellidos" name="lastName" defaultValue={user.lastName ?? ""} />
          <Field label="Correo electrónico" name="emailDisplay" defaultValue={user.email} disabled />
          <Field label="Teléfono" name="phone" defaultValue={user.phone ?? ""} />
          <div className="sm:col-span-2">
            <Field label="Dirección" name="address" defaultValue={user.address ?? ""} />
          </div>
          <Field label="Ciudad" name="city" defaultValue={user.city ?? ""} />
          <Field label="Código postal" name="postalCode" defaultValue={user.postalCode ?? ""} />
        </div>
        <Feedback feedback={feedback} />
        <button type="submit" disabled={pending} className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50">
          {pending ? "Guardando…" : "Guardar cambios"}
        </button>
      </form>
    </section>
  );
}

export function PasswordForm() {
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setPending(true);
    setFeedback(null);
    const result = await changePasswordAction(new FormData(form));
    setPending(false);
    setFeedback(result.ok ? { type: "ok", text: result.message ?? "Contraseña actualizada." } : { type: "error", text: result.error });
    if (result.ok) form.reset();
  }

  return (
    <section className="rounded-2xl border border-brand-surface-alt bg-white p-6">
      <h2 className="mb-1 font-serif text-xl font-bold text-brand-primary">Seguridad</h2>
      <p className="mb-5 text-sm text-muted">Cambia tu contraseña periódicamente.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Contraseña actual" name="currentPassword" type="password" required autoComplete="current-password" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nueva contraseña" name="newPassword" type="password" required autoComplete="new-password" />
          <Field label="Confirmar nueva contraseña" name="confirmPassword" type="password" required autoComplete="new-password" />
        </div>
        <Feedback feedback={feedback} />
        <button type="submit" disabled={pending} className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50">
          {pending ? "Guardando…" : "Cambiar contraseña"}
        </button>
      </form>
    </section>
  );
}

export function AddressForm({
  user,
}: {
  user: { phone: string | null; address: string | null; city: string | null; postalCode: string | null };
}) {
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const result = await updateAddressAction(new FormData(e.currentTarget));
    setPending(false);
    setFeedback(result.ok ? { type: "ok", text: result.message ?? "Guardado." } : { type: "error", text: result.error });
  }

  return (
    <section className="rounded-2xl border border-brand-surface-alt bg-white p-6">
      <h2 className="mb-1 font-serif text-xl font-bold text-brand-primary">Dirección de entrega</h2>
      <p className="mb-5 text-sm text-muted">Se usará para prellenar el proceso de compra.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Teléfono" name="phone" defaultValue={user.phone ?? ""} />
        <Field label="Dirección" name="address" defaultValue={user.address ?? ""} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ciudad" name="city" defaultValue={user.city ?? ""} required />
          <Field label="Código postal" name="postalCode" defaultValue={user.postalCode ?? ""} required />
        </div>
        <Feedback feedback={feedback} />
        <button type="submit" disabled={pending} className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50">
          {pending ? "Guardando…" : "Guardar dirección"}
        </button>
      </form>
    </section>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  required,
  disabled,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        disabled={disabled}
        autoComplete={autoComplete}
        className="w-full rounded-xl border border-brand-surface-alt px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30 disabled:bg-brand-surface disabled:text-muted"
      />
    </div>
  );
}
