import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AccountNav } from "@/components/store/account-nav";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/account");
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-brand-primary">Mi cuenta</h1>
        <p className="text-muted">Hola, {session.name}. Gestiona tu perfil, direcciones y pedidos.</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-4">
        <aside className="lg:col-span-1">
          <AccountNav isAdmin={session.role === "ADMIN"} />
        </aside>
        <div className="lg:col-span-3">{children}</div>
      </div>
    </div>
  );
}
