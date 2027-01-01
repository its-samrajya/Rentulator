import type { Metadata } from "next";
import { auth } from "@/auth";
import { hashToken } from "@/lib/auth/hashToken";
import prisma from "@/lib/prisma";
import { AuthShell, MessageCard } from "@/components/shared/auth-shell";
import { ClaimButton } from "./ClaimButton";

interface Props {
  params: Promise<{ token: string }>;
}

export const metadata: Metadata = {
  title: "Claim Your Room",
};

const ClaimPage = async ({ params }: Props) => {
  const { token } = await params;
  const session = await auth();

  const tenant = await prisma.tenant.findUnique({
    where: { inviteToken: hashToken(token) },
  });

  if (!tenant) {
    return (
      <AuthShell>
        <MessageCard title="This invite link is invalid." />
      </AuthShell>
    );
  }

  if (!tenant.inviteTokenExpiry || tenant.inviteTokenExpiry < new Date()) {
    return (
      <AuthShell>
        <MessageCard title="This invite link has expired." />
      </AuthShell>
    );
  }

  if (tenant.userId) {
    return (
      <AuthShell>
        <MessageCard title="This account has already been claimed" />
      </AuthShell>
    );
  }
  return (
    <AuthShell>
      <MessageCard
        title={`Claiming account for ${tenant.name}`}
        description="Sign in with Google to link this account."
      >
        <ClaimButton token={token} session={!!session} />
      </MessageCard>
    </AuthShell>
  );
};
export default ClaimPage;
