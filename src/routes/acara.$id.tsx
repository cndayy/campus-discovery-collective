import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  Clock,
  MapPin,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { EventCard, EventCover } from "@/components/event-card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/hooks/use-app-store";
import { categoryMeta } from "@/lib/categories";
import {
  formatDate,
  matchScore,
  registrationStatus,
  spotsLeft,
  todayISO,
} from "@/lib/event-rules";

export const Route = createFileRoute("/acara/$id")({
  head: () => ({
    meta: [
      { title: "Detail acara — EventMatch" },
      { name: "description", content: "Lihat jadwal, lokasi, kuota, dan cara mendaftar acara kampus ini." },
      { property: "og:title", content: "Detail acara — EventMatch" },
      { property: "og:description", content: "Lihat jadwal, lokasi, kuota, dan cara mendaftar acara kampus ini." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EventDetailPage,
});

function EventDetailPage() {
  const { id } = Route.useParams();
  const store = useAppStore();
  const { ready, events, user } = store;
  const event = events.find((e) => e.id === id);

  if (!event && !ready) {
    return (
      <div className="container-page space-y-4 py-10" aria-busy="true">
        <Skeleton className="h-56 w-full rounded-3xl" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-3xl font-extrabold">Acara tidak ditemukan</h1>
        <p className="mt-2 text-muted-foreground">
          Acara ini mungkin sudah dihapus oleh admin.
        </p>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/jelajah">Kembali ke Jelajah</Link>
        </Button>
      </div>
    );
  }

  const meta = categoryMeta(event.category);
  const registered = store.registeredCount(event.id);
  const status = registrationStatus(event, registered, todayISO());
  const left = spotsLeft(event, registered);
  const mine = store.isRegistered(event.id);
  const saved = store.isSaved(event.id);
  const isStudent = user?.role === "mahasiswa";
  const score = isStudent ? matchScore(user.interests, event.tags) : 0;
  const filled = Math.min(100, Math.round((registered / Math.max(1, event.quota)) * 100));

  const similar = events
    .filter((e) => e.id !== event.id && e.tags.some((t) => event.tags.includes(t)))
    .filter((e) => e.date >= todayISO())
    .slice(0, 3);

  const onRegister = () => {
    const result = store.register(event.id);
    if (result.ok) toast.success(result.message, { description: event.title });
    else toast.error(result.message);
  };

  const onCancel = () => {
    store.cancelRegistration(event.id);
    toast("Pendaftaran dibatalkan.");
  };

  const onSave = () => {
    const nowSaved = store.toggleSave(event.id);
    toast(nowSaved ? "Disimpan ke Kegiatanku." : "Dihapus dari simpanan.");
  };

  const facts = [
    { icon: CalendarDays, label: "Tanggal", value: formatDate(event.date) },
    { icon: Clock, label: "Waktu", value: event.time },
    { icon: MapPin, label: "Lokasi", value: `${event.location} (${event.mode})` },
    { icon: Ticket, label: "Biaya", value: event.fee },
  ];

  return (
    <div className="container-page py-8">
      <Link
        to="/jelajah"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Semua acara
      </Link>

      <EventCover event={event} className="mt-4 h-44 rounded-3xl border-2 border-ink sm:h-56" />

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <article className="min-w-0">
          <p className="text-sm font-bold text-primary">
            {meta.label} · {event.organizer}
          </p>
          <h1 className="mt-2 text-3xl leading-tight font-extrabold sm:text-4xl">{event.title}</h1>

          {isStudent && score > 0 && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">
              <Sparkles className="size-4" aria-hidden="true" />
              {score}% cocok dengan minatmu
            </p>
          )}

          <h2 className="mt-8 text-xl font-bold">Tentang acara</h2>
          <p className="mt-2 leading-relaxed text-foreground/85">{event.description}</p>

          <h2 className="mt-8 text-xl font-bold">Topik</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {event.tags.map((tag) => {
              const match = isStudent && user.interests.includes(tag);
              return (
                <li key={tag}>
                  <Link
                    to="/jelajah"
                    search={{ minat: tag }}
                    className={
                      match
                        ? "inline-block rounded-full border-2 border-ink bg-highlight px-3.5 py-1 text-sm font-semibold text-highlight-foreground"
                        : "inline-block rounded-full border-2 border-border bg-card px-3.5 py-1 text-sm font-semibold hover:border-ink"
                    }
                  >
                    {tag}
                  </Link>
                </li>
              );
            })}
          </ul>
        </article>

        <aside className="h-fit rounded-2xl border-2 border-ink bg-card p-6 shadow-pop lg:sticky lg:top-36">
          <dl className="space-y-4">
            {facts.map((f) => (
              <div key={f.label} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                <f.icon className="mt-0.5 size-5 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-muted-foreground">{f.label}</dt>
                  <dd className="font-semibold">{f.value}</dd>
                </div>
              </div>
            ))}
          </dl>

          <div className="mt-6 border-t border-border pt-5">
            <div className="flex items-center justify-between text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Users className="size-4" aria-hidden="true" />
                {registered} dari {event.quota} kursi terisi
              </span>
              <span className="text-muted-foreground">{filled}%</span>
            </div>
            <Progress value={filled} className="mt-2 h-2.5" aria-label="Kursi terisi" />
            <p className="mt-2 text-sm text-muted-foreground">
              {status === "closed"
                ? "Acara ini sudah selesai."
                : status === "full"
                  ? "Kuota sudah penuh."
                  : `Masih tersisa ${left} kursi.`}
            </p>
          </div>

          <div className="mt-5 space-y-2">
            {!ready ? (
              <Skeleton className="h-11 w-full rounded-full" />
            ) : !user ? (
              <Button asChild size="lg" className="w-full rounded-full">
                <Link to="/login">Masuk untuk mendaftar</Link>
              </Button>
            ) : !isStudent ? (
              <p className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">
                Kamu masuk sebagai admin. Kelola acara ini dari{" "}
                <Link to="/admin" search={{ tab: "acara" }} className="font-semibold text-primary underline">
                  Dasbor Admin
                </Link>
                .
              </p>
            ) : mine ? (
              <>
                <p className="rounded-xl bg-highlight p-3 text-center text-sm font-bold text-highlight-foreground">
                  Kamu sudah terdaftar
                </p>
                <Button variant="outline" className="w-full rounded-full" onClick={onCancel}>
                  Batalkan pendaftaran
                </Button>
              </>
            ) : (
              <Button
                size="lg"
                className="w-full rounded-full"
                disabled={status !== "open"}
                onClick={onRegister}
              >
                {status === "open"
                  ? "Daftar sekarang"
                  : status === "full"
                    ? "Kuota penuh"
                    : "Pendaftaran ditutup"}
              </Button>
            )}
            {ready && isStudent && (
              <Button
                variant="ghost"
                className="w-full rounded-full"
                aria-pressed={saved}
                onClick={onSave}
              >
                {saved ? <BookmarkCheck /> : <Bookmark />}
                {saved ? "Tersimpan" : "Simpan dulu"}
              </Button>
            )}
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl font-extrabold">Acara serupa</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
