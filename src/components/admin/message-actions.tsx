"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import { setMessageReadAction, deleteMessageAction } from "@/app/actions/admin";

export function MessageActions({ id, isRead }: { id: string; isRead: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function toggleRead() {
    setPending(true);
    const formData = new FormData();
    formData.set("id", id);
    formData.set("isRead", String(!isRead));
    const result = await setMessageReadAction(formData);
    setPending(false);
    if (result.ok) router.refresh();
    else alert(result.error);
  }

  async function remove() {
    if (!confirm("¿Eliminar este mensaje?")) return;
    setPending(true);
    const formData = new FormData();
    formData.set("id", id);
    const result = await deleteMessageAction(formData);
    setPending(false);
    if (result.ok) router.refresh();
    else alert(result.error);
  }

  return (
    <div className="flex flex-shrink-0 gap-1">
      <button
        onClick={toggleRead}
        disabled={pending}
        className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
        aria-label={isRead ? "Marcar como no leído" : "Marcar como leído"}
        title={isRead ? "Marcar como no leído" : "Marcar como leído"}
      >
        {isRead ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
      </button>
      <button
        onClick={remove}
        disabled={pending}
        className="rounded-lg p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        aria-label="Eliminar mensaje"
        title="Eliminar"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
