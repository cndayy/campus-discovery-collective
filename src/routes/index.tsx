import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";

import { EventCard, EventCover } from "@/components/event-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/hooks/use-app-store";
import { CATEGORIES } from "@/lib/categories";
import { formatDate } from "@/lib/event-rules";

const description =
  "Temukan seminar, workshop, lomba, organisasi, dan kegiatan kampus di Makassar yang cocok dengan minatmu di EventMatch.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EventMatch — Temukan kegiatan kampus sesuai minatmu" },
      { name: "description", content: description },
      { property: "og:title", content: "EventMatch — Temukan kegiatan kampus sesuai minatmu" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const STEPS = [
  {
    title: "Pilih minatmu",
    body: "Tandai topik yang kamu suka, dari teknologi sampai seni dan olahraga.",
  },
  {
    title: "Lihat yang cocok",
    body: "EventMatch mengurutkan acara berdasarkan seberapa cocok dengan minatmu.",
  },
  {
    title: "Daftar sekali klik",
    body: "Amankan kursimu dan pantau semua kegiatan yang kamu ikuti di satu tempat.",
  },
];

function Index() {
  const { events, user, ready } = useAppStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const featured = events.filter((e) => e.featured).slice(0, 3);
  const stack = events.slice(0, 3);
  const organizers = new Set(events.map((e) => e.organizer)).size;

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    void navigate({ to: "/jelajah", search: q ? { q } : {} });
  };

  const cta =
    ready && user?.role === "admin"
      ? { to: "/admin" as const, label: "Buka dasbor admin" }
      : ready && user
        ? { to: "/untukku" as const, label: "Lihat rekomendasiku" }
        : { to: "/login" as const, label: "Masuk dan atur minat" };

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border">
        <div className="dot-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="container-page relative grid gap-12 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-highlight px-3.5 py-1 text-xs font-bold text-highlight-foreground">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Untuk mahasiswa Makassar yang nggak mau ketinggalan
            </span>
            <h1 className="mt-5 text-4xl leading-[1.05] font-extrabold sm:text-5xl lg:text-6xl">
              Kegiatan kampus yang{" "}
              <span className="relative whitespace-nowrap text-primary">
                klop
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-1 h-2 rounded-full bg-highlight/80"
                />
              </span>{" "}
              sama minatmu.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Seminar, workshop, lomba, organisasi, dan kegiatan kampus di Makassar dalam satu tempat. Pilih
              minatmu, biar EventMatch yang mencarikan.
            </p>

            <form onSubmit={onSearch} className="mt-7 flex max-w-xl gap-2" role="search">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari hackathon, beasiswa, futsal…"
                  aria-label="Cari acara"
                  className="h-12 rounded-full border-2 border-ink bg-card pl-10 text-base"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 rounded-full px-6">
                Cari
              </Button>
            </form>

            <dl className="mt-9 grid max-w-md grid-cols-3 gap-4">
              {[
                { value: events.length, label: "acara aktif" },
                { value: CATEGORIES.length, label: "jenis kegiatan" },
                { value: organizers, label: "penyelenggara" },
              ].map((s) => (
                <div key={s.label}>
                  <dd className="font-display text-3xl font-extrabold">{s.value}</dd>
                  <dt className="text-sm text-muted-foreground">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto h-[25rem] w-full max-w-sm" aria-hidden="true">
            {stack.map((event, i) => {
              const tilt = ["rotate-[-7deg]", "rotate-[5deg]", "rotate-[-2deg]"][i] ?? "";
              const pos = ["top-0 left-0", "top-16 right-0", "top-40 left-6"][i] ?? "";
              return (
                <div
                  key={event.id}
                  className={`absolute w-64 overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-pop ${tilt} ${pos}`}
                >
                  <EventCover event={event} className="h-24" />
                  <div className="p-3.5">
                    <p className="line-clamp-2 font-display text-sm leading-snug font-bold">
                      {event.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatDate(event.date)}</p>
                  </div>
                </div>
              );
            })}
            <span className="absolute right-2 bottom-2 rotate-6 rounded-full border-2 border-ink bg-primary px-4 py-2 font-display text-sm font-bold text-primary-foreground shadow-pop">
              92% cocok
            </span>
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <h2 className="text-3xl font-extrabold">Mau cari apa hari ini?</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((c) => {
            const Icon = c.icon;
            const total = events.filter((e) => e.category === c.id).length;
            return (
              <Link
                key={c.id}
                to="/jelajah"
                search={{ kategori: c.id }}
                className={`group flex flex-col rounded-2xl border-2 border-ink p-5 text-ink transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop ${c.bg}`}
              >
                <Icon className="size-7" strokeWidth={1.75} aria-hidden="true" />
                <h3 className="mt-4 text-xl font-bold">{c.plural}</h3>
                <p className="mt-1 flex-1 text-sm opacity-80">{c.blurb}</p>
                <p className="mt-4 flex items-center gap-1 text-sm font-bold">
                  {total} acara
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-page pb-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-3xl font-extrabold">Lagi ramai dibicarakan</h2>
            <p className="mt-1 text-muted-foreground">Acara pilihan yang kursinya cepat habis.</p>
          </div>
          <Button asChild variant="outline" className="rounded-full border-2 border-ink">
            <Link to="/jelajah">
              Lihat semua acara
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </section>

      <section className="container-page">
        <div className="rounded-3xl border-2 border-ink bg-ink p-8 text-ink-foreground sm:p-12">
          <h2 className="max-w-xl text-3xl font-extrabold sm:text-4xl">
            Tiga langkah, langsung ketemu kegiatan yang pas.
          </h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="rounded-2xl border border-ink-foreground/20 p-5">
                <span className="grid size-9 place-items-center rounded-full bg-highlight font-display font-extrabold text-highlight-foreground">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-xl font-bold">{step.title}</h3>
                <p className="mt-1.5 text-sm text-ink-foreground/75">{step.body}</p>
              </li>
            ))}
          </ol>
          <Button
            asChild
            size="lg"
            className="mt-8 rounded-full bg-highlight text-highlight-foreground hover:bg-highlight/90"
          >
            <Link to={cta.to}>
              {cta.label}
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
