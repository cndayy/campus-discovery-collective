import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { GraduationCap, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/hooks/use-app-store";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Masuk — EventMatch" },
      { name: "description", content: "Masuk ke EventMatch sebagai mahasiswa atau admin." },
      { property: "og:title", content: "Masuk — EventMatch" },
      { property: "og:description", content: "Masuk ke EventMatch sebagai mahasiswa atau admin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

const DEMO_ACCOUNTS = [
  {
    role: "Mahasiswa",
    name: "Cindy Patikasari",
    email: "cindy@kampus.ac.id",
    password: "mahasiswa123",
    note: "Cari acara, atur minat, daftar kegiatan.",
    icon: GraduationCap,
    tone: "bg-cat-workshop",
  },
  {
    role: "Admin",
    name: "Rina Kartika",
    email: "admin@eventmatch.id",
    password: "admin123",
    note: "Kelola acara dan pantau pendaftar.",
    icon: ShieldCheck,
    tone: "bg-cat-seminar",
  },
];

function LoginPage() {
  const { login, user, ready, logout } = useAppStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const signIn = (mail: string, pass: string) => {
    const found = login(mail, pass);
    if (!found) {
      setError("Email atau kata sandi salah. Coba salah satu akun demo di samping.");
      return;
    }
    setError("");
    toast.success(`Selamat datang, ${found.name.split(" ")[0] ?? found.name}!`);
    void navigate({ to: found.role === "admin" ? "/admin" : "/untukku" });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Isi email dan kata sandi dulu.");
      return;
    }
    signIn(email, password);
  };

  return (
    <div className="container-page grid gap-10 py-12 lg:grid-cols-2 lg:items-start lg:py-16">
      <div>
        <h1 className="text-4xl font-extrabold">Masuk ke EventMatch</h1>
        <p className="mt-2 text-muted-foreground">
          Masuk sebagai mahasiswa untuk mencari kegiatan, atau sebagai admin untuk mengelolanya.
        </p>

        {ready && user ? (
          <div className="mt-8 rounded-2xl border-2 border-ink bg-card p-6">
            <p className="font-semibold">
              Kamu sudah masuk sebagai {user.name} ({user.role}).
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild className="rounded-full">
                <Link to={user.role === "admin" ? "/admin" : "/untukku"}>Lanjutkan</Link>
              </Button>
              <Button variant="outline" className="rounded-full" onClick={logout}>
                Ganti akun
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            noValidate
            className="mt-8 space-y-4 rounded-2xl border-2 border-ink bg-card p-6 shadow-pop"
          >
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@kampus.ac.id"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Kata sandi</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" className="w-full rounded-full">
              Masuk
            </Button>
          </form>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-bold">Akun demo</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Pilih salah satu untuk langsung masuk tanpa mengetik.
        </p>
        <div className="mt-5 space-y-4">
          {DEMO_ACCOUNTS.map((acc) => {
            const Icon = acc.icon;
            return (
              <div key={acc.email} className={`rounded-2xl border-2 border-ink p-5 text-ink ${acc.tone}`}>
                <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
                  <span className="grid size-11 place-items-center rounded-full bg-ink text-ink-foreground">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-xl font-bold">{acc.role}</h3>
                    <p className="text-sm opacity-80">{acc.note}</p>
                    <dl className="mt-3 space-y-0.5 text-sm">
                      <div className="flex gap-2">
                        <dt className="w-20 shrink-0 opacity-70">Email</dt>
                        <dd className="min-w-0 truncate font-semibold">{acc.email}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-20 shrink-0 opacity-70">Kata sandi</dt>
                        <dd className="font-semibold">{acc.password}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
                <Button
                  type="button"
                  className="mt-4 w-full rounded-full bg-ink text-ink-foreground hover:bg-ink/90"
                  disabled={!ready || !!user}
                  onClick={() => signIn(acc.email, acc.password)}
                >
                  Masuk sebagai {acc.role}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
