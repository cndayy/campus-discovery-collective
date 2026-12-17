import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Role } from "@/data/mock";
import { useAppStore } from "@/hooks/use-app-store";

export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { ready, user } = useAppStore();

  if (!ready) {
    return (
      <div className="container-page space-y-4 py-10" aria-busy="true">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (user?.role === role) return <>{children}</>;

  const roleLabel = role === "admin" ? "admin" : "mahasiswa";
  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-md rounded-2xl border-2 border-ink bg-card p-8 text-center shadow-pop">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-highlight text-highlight-foreground">
          <Lock className="size-5" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl font-bold">Halaman khusus {roleLabel}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {user
            ? `Kamu sedang masuk sebagai ${user.role}. Keluar dulu, lalu masuk dengan akun ${roleLabel}.`
            : `Masuk dengan akun ${roleLabel} untuk membuka halaman ini.`}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {!user && (
            <Button asChild className="rounded-full">
              <Link to="/login">Masuk</Link>
            </Button>
          )}
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/jelajah">Jelajah acara</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
