"use client";

import { generateInviteLink } from "@/actions/invitation/generateInviteLink";
import { Button } from "@/components/ui/button";
import { useTransition } from "react";
import { toast } from "react-toastify";

interface Props {
  tenantId: string;
}

export const InviteLinkButton = ({ tenantId }: Props) => {
  const [isPending, startTransition] = useTransition();
  const handleClick = () => {
    startTransition(async () => {
      try {
        const result = await generateInviteLink(tenantId);
        if (result.success) {
          await navigator.clipboard.writeText(result.data.link);
          toast.success("Invite link copied");
        } else {
          toast.error(result.message);
        }
      } catch (error) {
        console.error("Failed to generate invite link", error);
        toast.error("Unable to process your request. Please try again.");
      }
    });
  };
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleClick}
      disabled={isPending}
      className="cursor-pointer"
    >
      {isPending ? "Generating..." : "Invite"}
    </Button>
  );
};
