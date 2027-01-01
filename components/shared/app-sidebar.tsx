"use client";
import Image from "next/image";
import Link from "next/link";
import { LogOut, type LucideIcon } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { LogoMark } from "./logo";

export interface SidebarNavGroup {
  label: string;
  items: { href: string; label: string; icon: LucideIcon }[];
}

interface Props {
  homeHref: string;
  subtitle: string;
  groups: SidebarNavGroup[];
}

export function AppSidebar({ homeHref, subtitle, groups }: Props) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { setOpenMobile } = useSidebar();

  const isActive = (href: string) =>
    href === homeHref
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Sidebar collapsible="icon" className="print:hidden">
      <SidebarHeader className="h-14 justify-center border-b border-sidebar-border px-4 group-data-[collapsible=icon]:px-2">
        <div className="flex items-center gap-2.5">
          <LogoMark />
          <div className="min-w-0 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm leading-5 font-semibold tracking-tight text-foreground">
              Rentulator
            </p>
            <p className="truncate text-xs leading-4 text-muted-foreground">
              {subtitle}
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0 py-2">
        {groups.map((group) => (
          <SidebarGroup
            key={group.label}
            className="px-3 py-1.5 group-data-[collapsible=icon]:px-2"
          >
            <SidebarGroupLabel className="eyebrow text-[11px]">
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map(({ href, label, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={label}
                      className="h-10 md:h-9"
                    >
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setOpenMobile(false)}
                      >
                        <Icon />
                        <span>{label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3 group-data-[collapsible=icon]:px-2">
        <div className="flex items-center gap-2.5 overflow-hidden px-1 py-1 group-data-[collapsible=icon]:px-0">
          <Image
            src={session?.user?.image || "/images/profile.webp"}
            alt=""
            width={32}
            height={32}
            className="size-8 shrink-0 rounded-full border border-border object-cover"
          />
          <span className="truncate text-sm font-medium text-foreground group-data-[collapsible=icon]:hidden">
            {session?.user?.name}
          </span>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => signOut()}
              tooltip="Logout"
              className="h-10 cursor-pointer md:h-9"
            >
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
