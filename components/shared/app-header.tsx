import { SidebarTrigger } from "@/components/ui/sidebar";
import { formatNepaliDate } from "@/utils/nepaliDate";
import { LiveTime } from "./live-time";
import { ThemeToggle } from "./theme-toggle";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b bg-background/85 px-3 backdrop-blur-md sm:px-5 print:hidden">
      <SidebarTrigger className="size-10 shrink-0 text-muted-foreground hover:text-foreground md:size-8" />
      <div className="ml-auto flex min-w-0 items-center gap-3 text-sm">
        <span className="truncate font-medium">
          {formatNepaliDate(new Date(), "DD MMMM, YYYY")}
        </span>
        <span aria-hidden="true" className="h-4 w-px bg-border" />
        <LiveTime className="shrink-0 text-muted-foreground tabular-nums" />
        <ThemeToggle className="-ml-1 shrink-0" />
      </div>
    </header>
  );
}
