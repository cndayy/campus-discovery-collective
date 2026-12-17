import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Sparkles } from "lucide-react";

import { EventCard } from "@/components/event-card";
import { RequireRole } from "@/components/require-role";
import { Button } from "@/components/ui/button";
import { INTERESTS } from "@/data/mock";
import { useAppStore } from "@/hooks/use-app-store";
import { matchScore, todayISO } from "@/lib/event-rules";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/untukku")({
  head: () => ({
    meta: [
      { title: "Rekomendasi untukmu — EventMatch" },
      { name: "description", content: "Atur minatmu dan lihat acara kampus yang paling cocok." },
      { property: "og:title", content: "Rekomendasi untukmu — EventMatch" },
      { property: "og:description", content: "Atur minatmu dan lihat acara kampus yang paling cocok." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <RequireRole role="mahasiswa">
      <ForYouPage />
    </RequireRole>
  ),
});

function ForYouPage() {
  const { user, events, setInterests } = useAppStore();
  const interests = user?.interests ?? [];
  const today = todayISO();

  const toggle = (interest: string) => {
    setInterests(
      interests.includes(interest)
        ? interests.filter((i) => i !== interest)
        : [...interests, interest],
    );
  };

  const matches = events
    .filter((e) => e.date >= today)
    .map((event) => ({ event, score: matchScore(interests, event.tags) }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || a.event.date.localeCompare(b.event.date));

  return (
    <div className="container-page py-10">
      <p className="text-sm font-bold text-primary">Halo, {user?.name.split(" ")[0]}</p>
      <h1 className="mt-1 text-4xl font-extrabold">Pilihan untukmu</h1>
      <p className="mt-2 text-muted-foreground">
        Acara diurutkan dari yang paling cocok dengan minat yang kamu pilih.
      </p>

      <section className="mt-7 rounded-2xl border-2 border-ink bg-card p-6" aria-labelledby="minat-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="minat-heading" className="text-xl font-bold">
            Minatku
          </h2>
          <p className="text-sm text-muted-foreground">{interests.length} topik dipilih</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {INTERESTS.map((interest) => {
            const active = interests.includes(interest);
            return (
              <button
                key={interest}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(interest)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-colors",
                  active
                    ? "border-ink bg-highlight text-highlight-foreground"
                    : "border-border bg-background hover:border-ink",
                )}
              >
                {active && <Check className="size-3.5" aria-hidden="true" />}
                {interest}
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="cocok-heading">
        <h2 id="cocok-heading" className="flex items-center gap-2 text-2xl font-extrabold">
          <Sparkles className="size-5 text-primary" aria-hidden="true" />
          {matches.length} acara cocok untukmu
        </h2>

        {matches.length > 0 ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map(({ event, score }) => (
              <EventCard key={event.id} event={event} score={score} />
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border-2 border-dashed border-border bg-card p-10 text-center">
            <h3 className="text-xl font-bold">
              {interests.length === 0 ? "Pilih minatmu dulu" : "Belum ada acara untuk topik ini"}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {interests.length === 0
                ? "Tandai minimal satu topik di atas supaya kami bisa mencarikan acara."
                : "Coba tambah topik lain, atau lihat semua acara yang tersedia."}
            </p>
            <Button asChild variant="outline" className="mt-5 rounded-full border-2 border-ink">
              <Link to="/jelajah">Jelajah semua acara</Link>
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
