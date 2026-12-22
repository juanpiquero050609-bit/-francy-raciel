"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ReceiptText,
  Users,
  TicketPercent,
  Mail,
  Settings,
  ScrollText,
  Store,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";

const LINKS = [
  { href: "/admin", label: "Panel", icon: LayoutDashboard },
  { href: "/admin/products", label: "Productos", icon: Package },
  { href: "/admin/categories", label: "Categorías", icon: FolderTree },
  { href: "/admin/orders", label: "Pedidos", icon: ReceiptText },
  { href: "/admin/customers", label: "Clientes", icon: Users },
  { href: "/admin/coupons", label: "Cupones", icon: TicketPercent },
  { href: "/admin/messages", label: "Mensajes", icon: Mail },
  { href: "/admin/settings", label: "Configuración", icon: Settings },
  { href: "/admin/audit", label: "Auditoría", icon: ScrollText },
];

export function AdminShell({
  children,
  user,
  unreadMessages,
}: {
  children: React.ReactNode;
  user: { name: string; email: string };
  unreadMessages: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
              active ? "bg-brand-primary text-white" : "text-gray-600 hover:bg-gray-100 hover:text-brand-primary"
            }`}
          >
            <span className="flex items-center gap-2.5"><Icon className="h-4 w-4" /> {label}</span>
            {href === "/admin/messages" && unreadMessages > 0 && (
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? "bg-white text-brand-primary" : "bg-brand-primary text-white"}`}>
                {unreadMessages}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand-mark.svg" alt="" className="h-8 w-8" />
          <span className="font-serif font-bold text-brand-primary">Administración</span>
        </Link>
        <button onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-gray-100" aria-label="Abrir menú">
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-label="Cerrar menú" />
          <aside className="relative flex h-full w-72 flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-4">
              <span className="font-serif font-bold text-brand-primary">Administración</span>
              <button onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-gray-100" aria-label="Cerrar">
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
            <div className="border-t border-gray-200 p-3">
              <Link href="/" className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm text-gray-600 hover:bg-gray-100">
                <Store className="h-4 w-4" /> Ver tienda
              </Link>
            </div>
          </aside>
        </div>
      )}

      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-64 flex-col border-r border-gray-200 bg-white lg:flex">
          <div className="flex items-center gap-2.5 border-b border-gray-200 p-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand-mark.svg" alt="" className="h-9 w-9" />
            <div>
              <p className="font-serif text-sm font-bold leading-tight text-brand-primary">FRANCY &amp; RACIEL</p>
              <p className="text-[10px] uppercase tracking-wider text-gray-400">Administración</p>
            </div>
          </div>
          {nav}
          <div className="space-y-1 border-t border-gray-200 p-3">
            <Link href="/" className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-gray-600 hover:bg-gray-100">
              <Store className="h-4 w-4" /> Ver tienda
            </Link>
            <form action={logoutAction}>
              <button className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-red-600 hover:bg-red-50">
                <LogOut className="h-4 w-4" /> Cerrar sesión
              </button>
            </form>
            <div className="px-3.5 pt-2 text-[11px] text-gray-400">
              <p className="truncate font-medium text-gray-600">{user.name}</p>
              <p className="truncate">{user.email}</p>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
