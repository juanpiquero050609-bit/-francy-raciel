import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    redirect("/login?callbackUrl=/admin");
  }
  const unreadMessages = await db.contactMessage.count({ where: { isRead: false } });

  return (
    <AdminShell user={{ name: session.name, email: session.email }} unreadMessages={unreadMessages}>
      {children}
    </AdminShell>
  );
}
