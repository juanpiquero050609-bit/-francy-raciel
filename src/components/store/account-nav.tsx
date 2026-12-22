"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Package, MapPin, LayoutDashboard, LogOut } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";

export function AccountNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const links = [
    { href: "/account", label: "Perfil", icon: User },
    { href: "/account/orders", label: "Mis pedidos", icon: Package },
    { href: "/account/addresses", label: "Direcciones", icon: MapPin },
  ];

  return (
    <nav className="space-y-1 rounded-2xl border border-brand-surface-alt bg-white p-3">
      {links.map(({ href, label, icon: Icon }) => {
        const active = href === "/account" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm transition-colors ${
              active ? "bg-brand-primary/10 font-semibold text-brand-primary" : "text-muted hover:bg-brand-surface-alt hover:text-brand-primary"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </Link>
        );
      })}
      {isAdmin && (
        <Link href="/admin" className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm text-muted hover:bg-brand-surface-alt hover:text-brand-primary">
          <LayoutDashboard className="h-4 w-4" /> Administración
        </Link>
      )}
      <div className="my-2 h-px bg-brand-surface-alt" />
      <form action={logoutAction}>
        <button className="flex w-full items-center gap-2.5 rounded-xl px-4 py-3 text-sm text-red-600 hover:bg-red-50">
          <LogOut className="h-4 w-4" /> Cerrar sesión
        </button>
      </form>
    </nav>
  );
}
