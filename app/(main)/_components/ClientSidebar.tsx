"use client";
import { FileText, Home, Wallet } from "lucide-react";
import {
  AppSidebar,
  type SidebarNavGroup,
} from "@/components/shared/app-sidebar";

const NAV_GROUPS: SidebarNavGroup[] = [
  {
    label: "Menu",
    items: [
      { href: "/", label: "Home", icon: Home },
      { href: "/payments", label: "Payments", icon: Wallet },
      { href: "/invoices", label: "Invoices", icon: FileText },
    ],
  },
];

export function ClientSidebar() {
  return (
    <AppSidebar homeHref="/" subtitle="Tenant portal" groups={NAV_GROUPS} />
  );
}
