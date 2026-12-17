import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 64 64" className="size-8 shrink-0" aria-hidden="true">
        <rect width="64" height="64" rx="16" className="fill-primary" />
        <circle cx="25" cy="32" r="13" className="fill-highlight" />
        <circle cx="39" cy="32" r="13" className="fill-background" fillOpacity="0.92" />
        <path d="M32 21.2a13 13 0 0 1 0 21.6 13 13 0 0 1 0-21.6z" className="fill-ink" />
      </svg>
      <span className="font-display text-xl font-extrabold tracking-tight">
        Event<span className="text-primary">Match</span>
      </span>
    </span>
  );
}
