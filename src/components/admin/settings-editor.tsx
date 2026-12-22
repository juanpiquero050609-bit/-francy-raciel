"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveSettingsBulkAction } from "@/app/actions/admin";

interface Definition {
  key: string;
  label: string;
  help?: string;
  group: string;
  type: string;
}

interface Group {
  id: string;
  label: string;
  description: string;
}

export function SettingsEditor({
  settings,
  definitions,
  groups,
}: {
  settings: Record<string, string>;
  definitions: Definition[];
  groups: Group[];
}) {
  const router = useRouter();
  const [active, setActive] = useState(groups[0]?.id ?? "store");
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  const activeDefinition = definitions.filter((d) => d.group === active);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const result = await saveSettingsBulkAction(new FormData(e.currentTarget));
    setPending(false);
    setFeedback(result.ok ? { type: "ok", text: result.message ?? "Guardado." } : { type: "error", text: result.error ?? "Error." });
    if (result.ok) router.refresh();
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white">
      <div className="border-b border-gray-200 p-3">
        <div className="flex flex-wrap gap-1.5">
          {groups.map((g) => (
            <button
              key={g.id}
              onClick={() => { setActive(g.id); setFeedback(null); }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${active === g.id ? "bg-brand-primary text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-5">
        <p className="text-sm text-gray-500">{groups.find((g) => g.id === active)?.description}</p>
        {feedback && (
          <div className={`rounded-lg border p-3 text-sm ${feedback.type === "ok" ? "border-green-100 bg-green-50 text-green-800" : "border-red-100 bg-red-50 text-red-700"}`}>
            {feedback.text}
          </div>
        )}
        <div className="grid gap-5">
          {activeDefinition.map((def) => (
            <div key={def.key}>
              <label htmlFor={`setting_${def.key}`} className="mb-1 block text-sm font-medium text-brand-primary">{def.label}</label>
              {def.type === "textarea" ? (
                <textarea
                  id={`setting_${def.key}`}
                  name={`setting_${def.key}`}
                  rows={def.group === "legal" ? 14 : 4}
                  defaultValue={settings[def.key] ?? ""}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
                />
              ) : (
                <input
                  id={`setting_${def.key}`}
                  name={`setting_${def.key}`}
                  type={def.type === "number" ? "number" : def.type === "url" ? "url" : def.type === "email" ? "email" : def.type === "tel" ? "tel" : "text"}
                  defaultValue={settings[def.key] ?? ""}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
                />
              )}
              {def.help && <p className="mt-1 text-xs text-gray-400">{def.help}</p>}
            </div>
          ))}
        </div>
        <button type="submit" disabled={pending} className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50">
          {pending ? "Guardando…" : "Guardar sección"}
        </button>
      </form>
    </section>
  );
}
