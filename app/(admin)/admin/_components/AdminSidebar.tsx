"use client";
import {
  BedSingle,
  FileText,
  Gauge,
  LayoutDashboard,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import {
  AppSidebar,
  type SidebarNavGroup,
} from "@/components/shared/app-sidebar";

// Menu configuration - easy to extend
const NAV_GROUPS: SidebarNavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Billing",
    items: [
      { href: "/admin/invoice", label: "Invoice", icon: FileText },
      { href: "/admin/payment", label: "Payment", icon: Wallet },
    ],
  },
  {
    label: "Property",
    items: [
      { href: "/admin/tenants", label: "Tenants", icon: Users },
      { href: "/admin/rooms", label: "Rooms", icon: BedSingle },
      { href: "/admin/meters", label: "Meters", icon: Gauge },
    ],
  },
  {
    label: "Account",
    items: [{ href: "/admin/settings", label: "Settings", icon: Settings }],
  },
];

export function AdminSidebar() {
  return (
    <AppSidebar homeHref="/admin" subtitle="Admin" groups={NAV_GROUPS} />
  );
}
