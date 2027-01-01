"use client";

import { verificationAction } from "@/actions/user";
import { AuthShell, MessageCard } from "@/components/shared/auth-shell";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export default function NewVerificationForm() {
  const [error, setError] = useState<string | undefined>();
  const [success, setSuccess] = useState<string | undefined>();
  const searchParams = useSearchParams();

  const token = searchParams.get("token");

  const handleSubmit = useCallback(() => {
    if (!token) {
      setError("Missing Token");
      return;
    }
    verificationAction(token).then((data) =>
      data.success ? setSuccess(data.message) : setError(data.error)
    );
  }, [token]);

  useEffect(() => {
    handleSubmit();
  }, [handleSubmit]);

  return (
    <AuthShell>
      <MessageCard title="Confirm your verification">
        {!error && !success && (
          <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />
        )}
        {error && <p className="text-sm font-medium text-danger">{error}</p>}
        {success && (
          <p className="text-sm font-medium text-success">{success}</p>
        )}
        <Button asChild className="mt-6 w-full">
          <Link href="/login">Back to Login</Link>
        </Button>
      </MessageCard>
    </AuthShell>
  );
}
