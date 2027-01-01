import type { Metadata } from "next";
import { auth } from "@/auth";
import { SessionProvider } from "next-auth/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppHeader } from "@/components/shared/app-header";
import { AdminSidebar } from "./_components/AdminSidebar";

export const metadata: Metadata = {
  title: {
    template: "%s | Rentulator",
    default: "Rentulator",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  return (
    <SessionProvider session={session}>
      <TooltipProvider>
        <SidebarProvider defaultOpen className="flex-row">
          <AdminSidebar />
          <main className="flex min-w-0 flex-1 flex-col">
            <AppHeader />
            <div className="min-w-0 flex-1">{children}</div>
          </main>
        </SidebarProvider>
      </TooltipProvider>
    </SessionProvider>
  );
}
