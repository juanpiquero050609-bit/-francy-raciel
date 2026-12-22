import { ResetPasswordForm } from "./reset-form";

export const metadata = { title: "Restablecer contraseña" };

type SearchParams = Promise<{ token?: string }>;

export default async function ResetPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={token ?? ""} />;
}
