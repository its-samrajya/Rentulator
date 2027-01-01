import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthShell, MessageCard } from "@/components/shared/auth-shell";
import getCurrentTenant from "@/lib/auth/currentTenant";
import { SwitchAccountButton } from "./SwitchAccountButton";

export const metadata: Metadata = {
  title: "No Access Yet",
};

// Shown to people who are signed in but have not claimed an invite link
export default async function NoAccessPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role === "ADMIN") redirect("/admin");

  const tenant = await getCurrentTenant();
  if (tenant) redirect("/");

  return (
    <AuthShell>
      <MessageCard
        title="Your account isn't linked to a room yet"
        description={
          <>
            You&apos;re signed in as{" "}
            <span className="font-medium break-words text-foreground">
              {session.user.email}
            </span>
            . Ask your landlord for an invite link, then open it to connect this
            account. Already connected? You may have used a different account.
          </>
        }
      >
        <SwitchAccountButton />
      </MessageCard>
    </AuthShell>
  );
}
