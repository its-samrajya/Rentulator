"use client";
import Link from "next/link";
import { AuthShell, MessageCard } from "@/components/shared/auth-shell";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <AuthShell>
      <MessageCard
        title="Page not found"
        description="The page you are looking for does not exist."
      >
        <Button asChild className="w-full">
          <Link href="/">Go back home</Link>
        </Button>
      </MessageCard>
    </AuthShell>
  );
}
