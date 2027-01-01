import Link from "next/link";
import { AuthShell, MessageCard } from "@/components/shared/auth-shell";
import { Button } from "@/components/ui/button";

const ErrorCard = () => {
  return (
    <AuthShell>
      <MessageCard title="Oops! Something went wrong!">
        <Button asChild className="w-full">
          <Link href="/login">Back to Login</Link>
        </Button>
      </MessageCard>
    </AuthShell>
  );
};
export default ErrorCard;
