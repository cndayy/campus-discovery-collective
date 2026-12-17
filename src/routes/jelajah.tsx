import { createFileRoute } from "@tanstack/react-router";
import { Search, SearchX } from "lucide-react";
import { z } from "zod";

import { EventCard } from "@/components/event-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INTERESTS } from "@/data/mock";
import { useAppStore } from "@/hooks/use-app-store";
import { CATEGORIES } from "@/lib/categories";
import { matchScore, todayISO } from "@/lib/event-rules";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  q: z.string().optional(),
  kategori: z.string().optional(),
  minat: z.string().optional(),
});

const description =
  "Jelajahi semua seminar, workshop, lomba, organisasi, dan kegiatan kampus. Saring berdasarkan jenis dan topik.";

export const Route = createFileRoute("/jelajah")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Jelajah acara kampus — EventMatch" },
      { name: "description", content: description },
      { property: "og:title", content: "Jelajah acara kampus — EventMatch" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ExplorePage,
});

const ALL = "semua";

function ExplorePage() {
  const { q = "", kategori, minat } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { events, user } = useAppStore();

  const update = (patch: { q?: string; kategori?: string; minat?: string }) => {
    const next = { q, kategori, minat, ...patch };
    void navigate({
      to: ".",
      replace: true,
      search: {
        ...(next.q ? { q: next.q } : {}),
        ...(next.kategori ? { kategori: next.kategori } : {}),
        ...(next.minat ? { minat: next.minat } : {}),
      },
    });
  };

  const today = todayISO();
  const needle = q.trim().toLowerCase();
  const results = events
    .filter((e) => !kategori || e.category === kategori)
    .filter((e) => !minat || e.tags.includes(minat))
    .filter(
      (e) =>
        !needle ||
        [e.title, e.organizer, e.location, e.description, ...e.tags]
          .join(" ")
          .toLowerCase()
          .includes(needle),
    )
    .sort((a, b) => {
      const aPast = a.date < today;
      const bPast = b.date < today;
      if (aPast !== bPast) return aPast ? 1 : -1;
      return a.date.localeCompare(b.date);
    });

  const hasFilter = Boolean(needle || kategori || minat);
  const chip = (active: boolean) =>
    cn(
      "shrink-0 rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-colors",
      active
        ? "border-ink bg-ink text-ink-foreground"
        : "border-border bg-card text-foreground hover:border-ink",
    );

  return (
    <div className="container-page py-10">
      <h1 className="text-4xl font-extrabold">Jelajah acara</h1>
      <p className="mt-2 text-muted-foreground">
        Semua kegiatan kampus, diurutkan dari yang paling dekat.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="Cari judul, penyelenggara, atau lokasi"
            aria-label="Cari acara"
            className="h-11 rounded-full border-2 border-ink bg-card pl-10"
          />
        </div>
        <Select
          value={minat ?? ALL}
          onValueChange={(v) => update({ minat: v === ALL ? "" : v })}
        >
          <SelectTrigger aria-label="Saring topik" className="h-11 rounded-full border-2 border-ink bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Semua topik</SelectItem>
            {INTERESTS.map((i) => (
              <SelectItem key={i} value={i}>
                {i}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Jenis kegiatan">
        <button
          type="button"
          aria-pressed={!kategori}
          className={chip(!kategori)}
          onClick={() => update({ kategori: "" })}
        >
          Semua
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={kategori === c.id}
            className={chip(kategori === c.id)}
            onClick={() => update({ kategori: kategori === c.id ? "" : c.id })}
          >
            {c.label}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm font-semibold text-muted-foreground" aria-live="polite">
        {results.length} acara ditemukan
      </p>

      {results.length > 0 ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              {...(user?.role === "mahasiswa"
                ? { score: matchScore(user.interests, event.tags) }
                : {})}
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-border bg-card p-10 text-center">
          <SearchX className="mx-auto size-10 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-3 text-xl font-bold">Belum ada acara yang cocok</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Coba kata kunci lain atau longgarkan saringannya.
          </p>
          {hasFilter && (
            <Button
              variant="outline"
              className="mt-5 rounded-full border-2 border-ink"
              onClick={() => update({ q: "", kategori: "", minat: "" })}
            >
              Hapus semua saringan
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
