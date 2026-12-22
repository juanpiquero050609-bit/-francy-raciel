"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toggleCustomerActiveAction } from "@/app/actions/admin";

export function CustomerToggle({ userId, isActive }: { userId: string; isActive: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function toggle() {
    setPending(true);
    const formData = new FormData();
    formData.set("userId", userId);
    const result = await toggleCustomerActiveAction(formData);
    setPending(false);
    if (result.ok) router.refresh();
    else alert(result.error);
  }

  return (
    <button
      onClick={toggle}
      disabled={pending}
      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
        isActive ? "bg-red-50 text-red-600 hover:bg-red-100" : "bg-green-50 text-green-700 hover:bg-green-100"
      }`}
    >
      {pending ? "…" : isActive ? "Desactivar" : "Activar"}
    </button>
  );
}
