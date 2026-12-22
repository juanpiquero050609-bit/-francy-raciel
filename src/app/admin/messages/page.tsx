import { Mail, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";
import { MessageActions } from "@/components/admin/message-actions";

export const metadata = { title: "Mensajes" };

export default async function AdminMessages() {
  const messages = await db.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  const unread = messages.filter((m) => !m.isRead).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-brand-primary">Mensajes de contacto</h1>
        <p className="text-sm text-gray-500">
          {messages.length} mensajes · {unread} sin leer.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-400">
          Aún no has recibido mensajes desde el formulario de contacto.
        </div>
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li
              key={m.id}
              className={`rounded-2xl border bg-white p-5 ${m.isRead ? "border-gray-200" : "border-brand-primary/30 shadow-sm"}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-brand-primary">{m.name}</p>
                    {!m.isRead && (
                      <span className="rounded bg-brand-primary px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        Nuevo
                      </span>
                    )}
                    <span className="text-xs text-gray-400">{formatDateTime(m.createdAt)}</span>
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                    <a href={`mailto:${m.email}`} className="flex items-center gap-1 hover:text-brand-primary">
                      <Mail className="h-3.5 w-3.5" /> {m.email}
                    </a>
                    {m.phone && (
                      <a href={`tel:${m.phone}`} className="flex items-center gap-1 hover:text-brand-primary">
                        <Phone className="h-3.5 w-3.5" /> {m.phone}
                      </a>
                    )}
                  </p>
                  {m.subject && <p className="mt-3 text-sm font-medium text-gray-700">{m.subject}</p>}
                  <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-gray-600">{m.message}</p>
                </div>
                <MessageActions id={m.id} isRead={m.isRead} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
