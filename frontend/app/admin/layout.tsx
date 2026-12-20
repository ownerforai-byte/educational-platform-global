import { redirect } from "next/navigation";
import { requireOwnerEmail } from "@/lib/core/access-control";

/**
 * Owner-only guard for the whole /admin tree. Each admin sub-page is a client
 * component, so this layout is the one place the check runs before any of
 * them render; the backing /api/admin/* routes enforce the role themselves.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const owner = await requireOwnerEmail();
  if (!owner) redirect("/login");
  return <>{children}</>;
}
