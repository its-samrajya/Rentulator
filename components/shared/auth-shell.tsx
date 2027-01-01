import { cn } from "@/lib/utils";
import { LogoMark } from "./logo";
import { ThemeToggle } from "./theme-toggle";

/** Full-screen frame for login, password and message pages */
export function AuthShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="relative isolate flex min-h-svh w-full flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
      <div
        aria-hidden="true"
        className="mesh-gradient absolute inset-x-0 top-0 -z-10 h-[70svh] [mask-image:linear-gradient(to_bottom,black_40%,transparent)]"
      />
      <ThemeToggle className="absolute top-3 right-3 sm:top-4 sm:right-4" />
      <div className={cn("w-full max-w-sm", className)}>
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <LogoMark />
          <span className="text-xl font-semibold tracking-[-0.04em]">
            Rentulator
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Centred card for pages that only show a short message */
export function MessageCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border bg-card p-6 text-center sm:p-8">
      <h1 className="text-xl leading-7 font-semibold tracking-[-0.02em] text-balance">
        {title}
      </h1>
      {description ? (
        <p className="mt-2 text-sm text-pretty text-muted-foreground">
          {description}
        </p>
      ) : null}
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}
