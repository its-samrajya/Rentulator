import type { Metadata } from "next";
import { AuthShell, MessageCard } from "@/components/shared/auth-shell";

export const metadata: Metadata = {
  title: "Unauthorized",
};

export default function UnauthorizedPage() {
  return (
    <AuthShell>
      <MessageCard
        title="403 — Unauthorized"
        description="You don't have permission to view this page."
      />
    </AuthShell>
  );
}
