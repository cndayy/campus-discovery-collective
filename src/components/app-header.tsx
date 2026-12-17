import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/hooks/use-app-store";

const navClass = "shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors";
const activeNav = { className: "bg-ink text-ink-foreground" };
const inactiveNav = { className: "text-muted-foreground hover:bg-accent hover:text-foreground" };

export function AppHeader() {
  const { ready, user, logout } = useAppStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Kamu sudah keluar.");
    void navigate({ to: "/" });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link to="/" aria-label="EventMatch, ke beranda" className="shrink-0">
          <Logo />
        </Link>

        <div className="flex min-w-0 items-center gap-2">
          {!ready ? (
            <Skeleton className="h-9 w-28 rounded-full" />
          ) : user ? (
            <>
              <div className="hidden min-w-0 text-right sm:block">
                <p className="truncate text-sm font-semibold leading-tight">{user.name}</p>
                <p className="text-xs text-muted-foreground">
                  {user.role === "admin" ? "Admin" : `Mahasiswa · ${user.prodi}`}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-highlight font-display text-sm font-bold text-highlight-foreground"
              >
                {user.name.charAt(0)}
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout} className="rounded-full">
                <LogOut />
                Keluar
              </Button>
            </>
          ) : (
            <Button asChild className="rounded-full">
              <Link to="/login">Masuk</Link>
            </Button>
          )}
        </div>
      </div>

      <nav aria-label="Navigasi utama" className="border-t border-border/70">
        <div className="container-page flex gap-1 overflow-x-auto py-2">
          <Link to="/" className={navClass} activeProps={activeNav} inactiveProps={inactiveNav} activeOptions={{ exact: true }}>
            Beranda
          </Link>
          <Link to="/jelajah" className={navClass} activeProps={activeNav} inactiveProps={inactiveNav}>
            Jelajah
          </Link>
          {ready && user?.role === "mahasiswa" && (
            <>
              <Link to="/untukku" className={navClass} activeProps={activeNav} inactiveProps={inactiveNav}>
                Untukmu
              </Link>
              <Link to="/kegiatanku" className={navClass} activeProps={activeNav} inactiveProps={inactiveNav}>
                Kegiatanku
              </Link>
            </>
          )}
          {ready && user?.role === "admin" && (
            <Link to="/admin" className={navClass} activeProps={activeNav} inactiveProps={inactiveNav}>
              Dasbor Admin
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

export function AppFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-secondary/60">
      <div className="container-page flex flex-col gap-3 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <Logo />
        <p>Satu tempat untuk seminar, workshop, lomba, organisasi, dan kegiatan kampus di Makassar.</p>
      </div>
    </footer>
  );
}
