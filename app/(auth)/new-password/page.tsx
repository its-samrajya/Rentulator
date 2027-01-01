import { AuthShell } from "@/components/shared/auth-shell";
import { NewPasswordForm } from "@/components/NewPasswordForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Set New Password",
};

const NewPasswordPage = () => {
  return (
    <AuthShell>
      <NewPasswordForm />
    </AuthShell>
  );
};
export default NewPasswordPage;
