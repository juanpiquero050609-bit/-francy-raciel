"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ShoppingCart, Menu, X, Search, User, ChevronDown, LogOut, LayoutDashboard, Package } from "lucide-react";
import { useCart } from "@/components/store/cart-context";
import { CurrencySwitcher } from "@/components/store/currency-switcher";
import { logoutAction } from "@/app/actions/auth";

interface HeaderProps {
  session: { id: string; name: string; email: string; role: string } | null;
  storeName: string;
  tagline: string;
  logoUrl?: string;
  categories: { name: string; slug: string }[];
}

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/products", label: "Catálogo" },
  { href: "/contact", label: "Contacto" },
  { href: "/faq", label: "Preguntas frecuentes" },
];

function Wordmark({ storeName }: { storeName: string }) {
  const [first, ...rest] = storeName.split("&");
  return (
    <span className="font-serif text-lg font-semibold leading-none tracking-tight text-brand-primary sm:text-xl">
      {first.trim()}
      {rest.length > 0 && (
        <>
          {" "}
          <span className="italic text-brand-gold-dark">&amp;</span> {rest.join("&").trim()}
        </>
      )}
    </span>
  );
}

export function Header({ session, storeName, tagline, logoUrl, categories }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { itemCount, setIsOpen } = useCart();
  const pathname = usePathname();

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="bg-brand-primary px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[0.18em] text-white/90">
        {tagline}
      </div>
      <div className="border-b border-brand-surface-alt bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex flex-shrink-0 items-center gap-2.5" aria-label={storeName}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoUrl || "/brand-mark.svg"} alt="" className="h-10 w-10" />
            <Wordmark storeName={storeName} />
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors hover:text-brand-primary ${
                  pathname === link.href ? "text-brand-primary" : "text-foreground/80"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <form action="/products" className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                name="q"
                type="search"
                placeholder="Buscar productos…"
                aria-label="Buscar productos"
                className="w-44 rounded-full border border-brand-surface-alt bg-white py-2 pl-9 pr-4 text-sm outline-none transition-all focus:w-56 focus:ring-2 focus:ring-brand-primary/30 lg:w-52"
              />
            </form>

            <CurrencySwitcher className="hidden sm:inline-flex" />

            <div className="relative hidden md:block">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-full p-2 text-foreground hover:bg-brand-surface-alt [&::-webkit-details-marker]:hidden">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-surface text-xs font-bold uppercase text-brand-primary">
                    {session ? session.name.slice(0, 1) : <User className="h-4 w-4" />}
                  </span>
                  <ChevronDown className="h-3 w-3 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-brand-surface-alt bg-white py-1.5 shadow-xl">
                  {session ? (
                    <>
                      <div className="border-b border-brand-surface-alt px-4 py-2">
                        <p className="truncate text-sm font-semibold text-brand-primary">{session.name}</p>
                        <p className="truncate text-xs text-muted">{session.email}</p>
                      </div>
                      <MenuLink href="/account" icon={<User className="h-4 w-4" />}>Mi cuenta</MenuLink>
                      <MenuLink href="/account/orders" icon={<Package className="h-4 w-4" />}>Mis pedidos</MenuLink>
                      {session.role === "ADMIN" && (
                        <MenuLink href="/admin" icon={<LayoutDashboard className="h-4 w-4" />}>Panel de administración</MenuLink>
                      )}
                      <form action={logoutAction}>
                        <button className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50">
                          <LogOut className="h-4 w-4" /> Cerrar sesión
                        </button>
                      </form>
                    </>
                  ) : (
                    <>
                      <MenuLink href="/login" icon={<User className="h-4 w-4" />}>Iniciar sesión</MenuLink>
                      <MenuLink href="/register" icon={<User className="h-4 w-4" />}>Crear cuenta</MenuLink>
                    </>
                  )}
                </div>
              </details>
            </div>

            <button
              onClick={() => setIsOpen(true)}
              className="relative rounded-full p-2.5 text-foreground hover:bg-brand-surface-alt"
              aria-label={`Abrir carrito (${itemCount} artículos)`}
            >
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-brand-primary px-1 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-full p-2.5 text-foreground hover:bg-brand-surface-alt lg:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div
          className="fixed inset-0 z-[70] flex flex-col bg-background lg:hidden"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) setMenuOpen(false);
          }}
        >
          <div className="flex items-center justify-between border-b border-brand-surface-alt px-4 py-3">
            <Link href="/" className="flex items-center gap-2" onClick={() => setMenuOpen(false)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoUrl || "/brand-mark.svg"} alt="" className="h-9 w-9" />
              <Wordmark storeName={storeName} />
            </Link>
            <button onClick={() => setMenuOpen(false)} className="rounded-full p-2 hover:bg-brand-surface-alt" aria-label="Cerrar menú">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <form action="/products" className="relative mb-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                name="q"
                type="search"
                placeholder="Buscar productos…"
                className="w-full rounded-xl border border-brand-surface-alt bg-white py-3 pl-9 pr-4 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
              />
            </form>
            <nav className="space-y-1">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} className="block rounded-xl px-4 py-3 text-sm font-medium hover:bg-brand-surface-alt">
                  {link.label}
                </Link>
              ))}
            </nav>
            {categories.length > 0 && (
              <div className="mt-4 border-t border-brand-surface-alt pt-4">
                <p className="px-4 pb-2 text-xs font-semibold uppercase tracking-wider text-muted">Categorías</p>
                <div className="grid grid-cols-2 gap-1">
                  {categories.map((c) => (
                    <Link key={c.slug} href={`/products?category=${c.slug}`} className="rounded-xl px-4 py-2.5 text-sm text-foreground/80 hover:bg-brand-surface-alt">
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-brand-surface-alt px-4 pt-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">Moneda</span>
              <CurrencySwitcher />
            </div>
            <div className="mt-4 space-y-1 border-t border-brand-surface-alt pt-4">
              {session ? (
                <>
                  <div className="px-4 pb-2">
                    <p className="text-sm font-semibold text-brand-primary">{session.name}</p>
                    <p className="text-xs text-muted">{session.email}</p>
                  </div>
                  <Link href="/account" className="block rounded-xl px-4 py-3 text-sm hover:bg-brand-surface-alt">Mi cuenta</Link>
                  <Link href="/account/orders" className="block rounded-xl px-4 py-3 text-sm hover:bg-brand-surface-alt">Mis pedidos</Link>
                  {session.role === "ADMIN" && (
                    <Link href="/admin" className="block rounded-xl px-4 py-3 text-sm font-medium text-brand-primary hover:bg-brand-surface-alt">
                      Panel de administración
                    </Link>
                  )}
                  <form action={logoutAction}>
                    <button className="w-full rounded-xl px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50">Cerrar sesión</button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className="block rounded-xl px-4 py-3 text-sm hover:bg-brand-surface-alt">Iniciar sesión</Link>
                  <Link href="/register" className="block rounded-xl px-4 py-3 text-sm hover:bg-brand-surface-alt">Crear cuenta</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function MenuLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-brand-surface-alt">
      {icon} {children}
    </Link>
  );
}
