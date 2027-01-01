"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export const SwitchAccountButton = () => {
  const [isPending, setIsPending] = useState(false);

  const handleClick = async () => {
    setIsPending(true);
    try {
      await signOut({ redirectTo: "/login" });
    } catch {
      setIsPending(false);
    }
  };

  return (
    <Button className="w-full" onClick={handleClick} disabled={isPending}>
      {isPending ? "Please wait..." : "Use a different account"}
    </Button>
  );
};
