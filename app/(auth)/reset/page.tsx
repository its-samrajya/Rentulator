import { AuthShell } from "@/components/shared/auth-shell";
import { ResetForm } from "@/components/ResetForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset Password",
};

const ResetPage = () => {
  return (
    <AuthShell>
      <ResetForm />
    </AuthShell>
  );
};
export default ResetPage;
