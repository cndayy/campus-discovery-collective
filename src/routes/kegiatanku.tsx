import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, MapPin } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { RequireRole } from "@/components/require-role";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CampusEvent } from "@/data/mock";
import { useAppStore } from "@/hooks/use-app-store";
import { categoryMeta } from "@/lib/categories";
import { dateParts, formatDate, todayISO } from "@/lib/event-rules";

export const Route = createFileRoute("/kegiatanku")({
  validateSearch: z.object({ tab: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Kegiatanku — EventMatch" },
      { name: "description", content: "Acara yang kamu ikuti dan yang kamu simpan di EventMatch." },
      { property: "og:title", content: "Kegiatanku — EventMatch" },
      { property: "og:description", content: "Acara yang kamu ikuti dan yang kamu simpan di EventMatch." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <RequireRole role="mahasiswa">
      <MyActivitiesPage />
    </RequireRole>
  ),
});

function Row({
  event,
  actionLabel,
  onAction,
}: {
  event: CampusEvent;
  actionLabel: string;
  onAction: () => void;
}) {
  const meta = categoryMeta(event.category);
  const { day, month } = dateParts(event.date);
  const past = event.date < todayISO();
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-2xl border-2 border-ink bg-card p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center">
      <div className={`grid size-16 place-items-center rounded-xl border-2 border-ink text-center leading-none text-ink ${meta.bg}`}>
        <div>
          <p className="font-display text-2xl font-extrabold">{day}</p>
          <p className="mt-0.5 text-[11px] font-bold uppercase">{month}</p>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-primary">
          {meta.label}
          {past && <span className="text-muted-foreground"> · Sudah selesai</span>}
        </p>
        <Link
          to="/acara/$id"
          params={{ id: event.id }}
          className="mt-0.5 block truncate font-display text-lg font-bold hover:text-primary"
        >
          {event.title}
        </Link>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {formatDate(event.date)} · {event.time}
          </span>
        </p>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{event.location}</span>
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="col-span-2 rounded-full sm:col-span-1"
        onClick={onAction}
      >
        {actionLabel}
      </Button>
    </li>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-border bg-card p-10 text-center">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
      <Button asChild className="mt-5 rounded-full">
        <Link to="/untukku">Lihat rekomendasi</Link>
      </Button>
    </div>
  );
}

function MyActivitiesPage() {
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { user, events, registrations, saved, cancelRegistration, toggleSave } = useAppStore();
  const active = tab === "disimpan" ? "disimpan" : "terdaftar";

  const pick = (list: typeof registrations) =>
    events
      .filter((e) => list.some((r) => r.userId === user?.id && r.eventId === e.id))
      .sort((a, b) => a.date.localeCompare(b.date));
  const joined = pick(registrations);
  const bookmarked = pick(saved);

  return (
    <div className="container-page py-10">
      <h1 className="text-4xl font-extrabold">Kegiatanku</h1>
      <p className="mt-2 text-muted-foreground">Pantau acara yang kamu ikuti dan yang kamu simpan.</p>

      <Tabs
        value={active}
        onValueChange={(v) => void navigate({ to: ".", search: { tab: v } })}
        className="mt-6"
      >
        <TabsList>
          <TabsTrigger value="terdaftar">Terdaftar ({joined.length})</TabsTrigger>
          <TabsTrigger value="disimpan">Disimpan ({bookmarked.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="terdaftar" className="mt-5">
          {joined.length > 0 ? (
            <ul className="space-y-3">
              {joined.map((event) => (
                <Row
                  key={event.id}
                  event={event}
                  actionLabel="Batalkan"
                  onAction={() => {
                    cancelRegistration(event.id);
                    toast("Pendaftaran dibatalkan.");
                  }}
                />
              ))}
            </ul>
          ) : (
            <Empty
              title="Belum ada acara yang kamu ikuti"
              body="Daftar ke acara yang kamu suka, nanti jadwalnya muncul di sini."
            />
          )}
        </TabsContent>

        <TabsContent value="disimpan" className="mt-5">
          {bookmarked.length > 0 ? (
            <ul className="space-y-3">
              {bookmarked.map((event) => (
                <Row
                  key={event.id}
                  event={event}
                  actionLabel="Hapus simpanan"
                  onAction={() => {
                    toggleSave(event.id);
                    toast("Dihapus dari simpanan.");
                  }}
                />
              ))}
            </ul>
          ) : (
            <Empty
              title="Belum ada acara tersimpan"
              body="Simpan acara yang menarik supaya gampang ditemukan lagi."
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
