import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarRange, Pencil, Plus, RotateCcw, Search, Trash2, TrendingUp, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { EventFormDialog } from "@/components/event-form-dialog";
import { RequireRole } from "@/components/require-role";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CampusEvent } from "@/data/mock";
import { useAppStore, type EventInput } from "@/hooks/use-app-store";
import { CATEGORIES, categoryMeta } from "@/lib/categories";
import { formatDate, todayISO } from "@/lib/event-rules";

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({ tab: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Dasbor Admin — EventMatch" },
      { name: "description", content: "Kelola acara kampus dan pantau pendaftar di EventMatch." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Dasbor Admin — EventMatch" },
      { property: "og:description", content: "Kelola acara kampus dan pantau pendaftar di EventMatch." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <RequireRole role="admin">
      <AdminPage />
    </RequireRole>
  ),
});

const TABS = ["ringkasan", "acara", "pengguna"] as const;

function AdminPage() {
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const store = useAppStore();
  const { events, users, registrations, registeredCount } = store;
  const active = TABS.find((t) => t === tab) ?? "ringkasan";

  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CampusEvent | null>(null);
  const [deleting, setDeleting] = useState<CampusEvent | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const today = todayISO();
  const students = users.filter((u) => u.role === "mahasiswa");
  const totalRegistered = events.reduce((sum, e) => sum + registeredCount(e.id), 0);
  const totalQuota = events.reduce((sum, e) => sum + e.quota, 0);
  const fillRate = totalQuota > 0 ? Math.round((totalRegistered / totalQuota) * 100) : 0;
  const upcoming = events.filter((e) => e.date >= today).length;

  const stats = [
    { label: "Total acara", value: events.length, note: `${upcoming} akan datang`, icon: CalendarRange, tone: "bg-cat-seminar" },
    { label: "Total pendaftar", value: totalRegistered.toLocaleString("id-ID"), note: `dari ${totalQuota.toLocaleString("id-ID")} kursi`, icon: Users, tone: "bg-cat-workshop" },
    { label: "Keterisian", value: `${fillRate}%`, note: "rata-rata semua acara", icon: TrendingUp, tone: "bg-cat-lomba" },
    { label: "Mahasiswa", value: students.length, note: "akun terdaftar", icon: Users, tone: "bg-cat-organisasi" },
  ];

  const byCategory = CATEGORIES.map((c) => ({
    meta: c,
    count: events.filter((e) => e.category === c.id).length,
  }));
  const maxCount = Math.max(1, ...byCategory.map((c) => c.count));

  const popular = [...events]
    .sort((a, b) => registeredCount(b.id) / Math.max(1, b.quota) - registeredCount(a.id) / Math.max(1, a.quota))
    .slice(0, 5);

  const needle = query.trim().toLowerCase();
  const rows = events
    .filter((e) => !needle || `${e.title} ${e.organizer}`.toLowerCase().includes(needle))
    .sort((a, b) => a.date.localeCompare(b.date));

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (event: CampusEvent) => {
    setEditing(event);
    setFormOpen(true);
  };
  const submit = (input: EventInput) => {
    if (editing) {
      store.updateEvent(editing.id, input);
      toast.success("Perubahan disimpan.");
    } else {
      store.addEvent(input);
      toast.success("Acara baru ditambahkan.");
    }
  };

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-primary">Dasbor Admin</p>
          <h1 className="mt-1 text-4xl font-extrabold">Kelola EventMatch</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="rounded-full" onClick={() => setResetOpen(true)}>
            <RotateCcw />
            Pulihkan data contoh
          </Button>
          <Button className="rounded-full" onClick={openCreate}>
            <Plus />
            Tambah acara
          </Button>
        </div>
      </div>

      <Tabs
        value={active}
        onValueChange={(v) => void navigate({ to: ".", search: { tab: v } })}
        className="mt-6"
      >
        <TabsList>
          <TabsTrigger value="ringkasan">Ringkasan</TabsTrigger>
          <TabsTrigger value="acara">Acara ({events.length})</TabsTrigger>
          <TabsTrigger value="pengguna">Pengguna ({users.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="ringkasan" className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className={`rounded-2xl border-2 border-ink p-5 text-ink ${s.tone}`}>
                <s.icon className="size-5" aria-hidden="true" />
                <p className="mt-3 font-display text-4xl font-extrabold">{s.value}</p>
                <p className="font-semibold">{s.label}</p>
                <p className="text-sm opacity-75">{s.note}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border-2 border-ink bg-card p-6">
              <h2 className="text-xl font-bold">Acara per jenis</h2>
              <ul className="mt-5 space-y-3">
                {byCategory.map(({ meta, count }) => (
                  <li key={meta.id} className="grid grid-cols-[6.5rem_minmax(0,1fr)_2rem] items-center gap-3 text-sm">
                    <span className="font-semibold">{meta.label}</span>
                    <span className="h-6 overflow-hidden rounded-full bg-muted">
                      <span
                        className={`block h-full rounded-full border-2 border-ink ${meta.bg}`}
                        style={{ width: `${Math.max(count > 0 ? 8 : 0, (count / maxCount) * 100)}%` }}
                      />
                    </span>
                    <span className="text-right font-display font-bold">{count}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border-2 border-ink bg-card p-6">
              <h2 className="text-xl font-bold">Paling diminati</h2>
              <ol className="mt-5 space-y-4">
                {popular.map((event) => {
                  const reg = registeredCount(event.id);
                  const pct = Math.min(100, Math.round((reg / Math.max(1, event.quota)) * 100));
                  return (
                    <li key={event.id}>
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-sm">
                        <Link
                          to="/acara/$id"
                          params={{ id: event.id }}
                          className="truncate font-semibold hover:text-primary"
                        >
                          {event.title}
                        </Link>
                        <span className="text-muted-foreground">
                          {reg}/{event.quota}
                        </span>
                      </div>
                      <Progress value={pct} className="mt-1.5 h-2" aria-label={`Keterisian ${event.title}`} />
                    </li>
                  );
                })}
              </ol>
            </section>
          </div>
        </TabsContent>

        <TabsContent value="acara" className="mt-6">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul atau penyelenggara"
              aria-label="Cari acara"
              className="pl-9"
            />
          </div>

          <div className="mt-4 overflow-x-auto rounded-2xl border-2 border-ink bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Acara</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Pendaftar</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                      {events.length === 0
                        ? "Belum ada acara. Tambahkan acara pertama."
                        : "Tidak ada acara yang cocok dengan pencarian."}
                    </TableCell>
                  </TableRow>
                )}
                {rows.map((event) => {
                  const reg = registeredCount(event.id);
                  const meta = categoryMeta(event.category);
                  const status = event.date < today ? "Selesai" : reg >= event.quota ? "Penuh" : "Dibuka";
                  return (
                    <TableRow key={event.id}>
                      <TableCell className="max-w-72">
                        <Link
                          to="/acara/$id"
                          params={{ id: event.id }}
                          className="line-clamp-1 font-semibold hover:text-primary"
                        >
                          {event.title}
                        </Link>
                        <p className="line-clamp-1 text-xs text-muted-foreground">{event.organizer}</p>
                      </TableCell>
                      <TableCell>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold text-ink ${meta.bg}`}>
                          {meta.label}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{formatDate(event.date)}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {reg} / {event.quota}
                      </TableCell>
                      <TableCell>
                        <span
                          className={
                            status === "Dibuka"
                              ? "font-semibold text-success"
                              : status === "Penuh"
                                ? "font-semibold text-destructive"
                                : "text-muted-foreground"
                          }
                        >
                          {status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" aria-label={`Ubah ${event.title}`} onClick={() => openEdit(event)}>
                            <Pencil />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Hapus ${event.title}`}
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleting(event)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="pengguna" className="mt-6">
          <div className="overflow-x-auto rounded-2xl border-2 border-ink bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Peran</TableHead>
                  <TableHead>Program studi</TableHead>
                  <TableHead>Minat</TableHead>
                  <TableHead className="text-right">Acara diikuti</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <p className="font-semibold">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          u.role === "admin" ? "bg-ink text-ink-foreground" : "bg-highlight text-highlight-foreground"
                        }`}
                      >
                        {u.role === "admin" ? "Admin" : "Mahasiswa"}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      {u.prodi}
                      {u.role === "mahasiswa" && ` · ${u.angkatan}`}
                    </TableCell>
                    <TableCell className="min-w-48 text-sm text-muted-foreground">
                      {u.interests.length > 0 ? u.interests.join(", ") : "–"}
                    </TableCell>
                    <TableCell className="text-right font-display font-bold">
                      {u.role === "mahasiswa" ? registrations.filter((r) => r.userId === u.id).length : "–"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>

      <EventFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        event={editing}
        registered={editing ? registeredCount(editing.id) : 0}
        onSubmit={submit}
      />

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus acara ini?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleting?.title}” beserta data pendaftarnya akan dihapus dan tidak tampil lagi untuk mahasiswa.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleting) {
                  store.deleteEvent(deleting.id);
                  toast.success("Acara dihapus.");
                }
                setDeleting(null);
              }}
            >
              Hapus acara
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Pulihkan data contoh?</AlertDialogTitle>
            <AlertDialogDescription>
              Semua acara, pendaftaran, dan minat kembali ke data awal. Perubahan yang sudah dibuat akan hilang.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                store.resetData();
                toast.success("Data contoh dipulihkan.");
              }}
            >
              Pulihkan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
