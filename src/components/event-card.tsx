import { Link } from "@tanstack/react-router";
import { CalendarDays, MapPin, Sparkles } from "lucide-react";

import type { CampusEvent } from "@/data/mock";
import { useAppStore } from "@/hooks/use-app-store";
import { categoryMeta } from "@/lib/categories";
import { dateParts, formatDate, registrationStatus, spotsLeft, todayISO } from "@/lib/event-rules";
import { cn } from "@/lib/utils";

export function EventCover({ event, className }: { event: CampusEvent; className?: string }) {
  const meta = categoryMeta(event.category);
  const Icon = meta.icon;
  const { day, month } = dateParts(event.date);
  return (
    <div className={cn("relative overflow-hidden text-ink", meta.bg, className)}>
      <div className="dot-grid absolute inset-0 opacity-70" aria-hidden="true" />
      <Icon
        aria-hidden="true"
        strokeWidth={1.25}
        className="absolute -right-5 -bottom-6 size-36 rotate-[-12deg] opacity-25"
      />
      <div className="relative flex h-full items-start justify-between p-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-xs font-bold text-ink-foreground">
          <Icon className="size-3.5" aria-hidden="true" />
          {meta.label}
        </span>
        <div className="rounded-xl border-2 border-ink bg-background px-3 py-1.5 text-center leading-none">
          <p className="font-display text-2xl font-extrabold">{day}</p>
          <p className="mt-0.5 text-[11px] font-bold tracking-wide uppercase">{month}</p>
        </div>
      </div>
    </div>
  );
}

export function EventCard({ event, score }: { event: CampusEvent; score?: number }) {
  const { registeredCount, isRegistered } = useAppStore();
  const registered = registeredCount(event.id);
  const status = registrationStatus(event, registered, todayISO());
  const left = spotsLeft(event, registered);
  const mine = isRegistered(event.id);

  return (
    <Link
      to="/acara/$id"
      params={{ id: event.id }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border-2 border-ink bg-card transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop focus-visible:shadow-pop focus-visible:outline-hidden"
    >
      <EventCover event={event} className="h-32" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {score !== undefined && score > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
              <Sparkles className="size-3" aria-hidden="true" />
              {score}% cocok
            </span>
          )}
          {mine && (
            <span className="rounded-full bg-highlight px-2.5 py-0.5 text-xs font-bold text-highlight-foreground">
              Terdaftar
            </span>
          )}
          <span className="rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
            {event.mode}
          </span>
        </div>

        <h3 className="line-clamp-2 text-lg leading-snug font-bold group-hover:text-primary">
          {event.title}
        </h3>
        <p className="text-sm text-muted-foreground">{event.organizer}</p>

        <dl className="mt-auto space-y-1.5 text-sm">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <dt className="sr-only">Tanggal</dt>
            <dd className="min-w-0 truncate">{formatDate(event.date)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <dt className="sr-only">Lokasi</dt>
            <dd className="min-w-0 truncate">{event.location}</dd>
          </div>
        </dl>

        <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-xs font-semibold">
          <span className="text-muted-foreground">{event.fee}</span>
          <span
            className={cn(
              status === "open" && left <= 10 ? "text-destructive" : "text-foreground",
              status !== "open" && "text-muted-foreground",
            )}
          >
            {status === "closed" ? "Sudah selesai" : status === "full" ? "Kuota penuh" : `Sisa ${left} kursi`}
          </span>
        </div>
      </div>
    </Link>
  );
}

export function EventGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-80 animate-pulse rounded-2xl border-2 border-border bg-muted" />
      ))}
    </div>
  );
}
