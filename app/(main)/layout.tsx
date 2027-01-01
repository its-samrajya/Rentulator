import type { Metadata } from "next";
import { auth } from "@/auth";
import { SessionProvider } from "next-auth/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ClientSidebar } from "./_components/ClientSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppHeader } from "@/components/shared/app-header";

export const metadata: Metadata = {
	title: {
		template: "%s | Rentulator",
		default: "Rentulator - Rental Property Management",
	},
	description:
		"Manage tenants, rooms, electric bills, and invoices for rental properties with Rentulator",
};

export default async function TenantLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const session = await auth();
	return (
		<SessionProvider session={session}>
			<TooltipProvider>
				<SidebarProvider defaultOpen className="flex-row">
					<ClientSidebar />
					<main className="flex min-w-0 flex-1 flex-col">
						<AppHeader />
						<div className="min-w-0 flex-1">{children}</div>
					</main>
				</SidebarProvider>
			</TooltipProvider>
		</SessionProvider>
	);
}
