import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { INTERESTS, type CampusEvent, type Category, type EventMode } from "@/data/mock";
import type { EventInput } from "@/hooks/use-app-store";
import { CATEGORIES } from "@/lib/categories";
import { cn } from "@/lib/utils";

const MODES: EventMode[] = ["Offline", "Online", "Hybrid"];

const blank: EventInput = {
  title: "",
  category: "seminar",
  organizer: "",
  date: "",
  time: "",
  location: "",
  mode: "Offline",
  description: "",
  tags: [],
  quota: 50,
  fee: "Gratis",
  featured: false,
};

type Errors = Partial<Record<keyof EventInput, string>>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Acara yang diedit; kosong berarti menambah acara baru */
  event: CampusEvent | null;
  /** Jumlah pendaftar saat ini, kuota tidak boleh lebih kecil */
  registered: number;
  onSubmit: (input: EventInput) => void;
}

export function EventFormDialog({ open, onOpenChange, event, registered, onSubmit }: Props) {
  const [form, setForm] = useState<EventInput>(blank);
  const [quotaText, setQuotaText] = useState("50");
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    if (!open) return;
    if (event) {
      const { id: _id, baseRegistered: _base, ...rest } = event;
      setForm(rest);
      setQuotaText(String(event.quota));
    } else {
      setForm(blank);
      setQuotaText("50");
    }
    setErrors({});
  }, [open, event]);

  const set = <K extends keyof EventInput>(key: K, value: EventInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const toggleTag = (tag: string) =>
    set("tags", form.tags.includes(tag) ? form.tags.filter((t) => t !== tag) : [...form.tags, tag]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const quota = Number(quotaText);
    const next: Errors = {};
    if (form.title.trim().length < 5) next.title = "Judul minimal 5 karakter.";
    if (!form.organizer.trim()) next.organizer = "Isi nama penyelenggara.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) next.date = "Pilih tanggal acara.";
    if (!form.time.trim()) next.time = "Isi waktu acara.";
    if (!form.location.trim()) next.location = "Isi lokasi acara.";
    if (form.description.trim().length < 20) next.description = "Deskripsi minimal 20 karakter.";
    if (form.tags.length === 0) next.tags = "Pilih minimal satu topik.";
    if (!Number.isInteger(quota) || quota < 1) next.quota = "Kuota harus angka bulat lebih dari 0.";
    else if (quota < registered) next.quota = `Sudah ada ${registered} pendaftar, kuota tidak boleh lebih kecil.`;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSubmit({
      ...form,
      title: form.title.trim(),
      organizer: form.organizer.trim(),
      time: form.time.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      fee: form.fee.trim() || "Gratis",
      quota,
    });
    onOpenChange(false);
  };

  const err = (key: keyof EventInput) =>
    errors[key] ? (
      <p id={`err-${key}`} role="alert" className="text-xs font-medium text-destructive">
        {errors[key]}
      </p>
    ) : null;
  const aria = (key: keyof EventInput) =>
    errors[key] ? { "aria-invalid": true, "aria-describedby": `err-${key}` } : {};

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            {event ? "Ubah acara" : "Tambah acara baru"}
          </DialogTitle>
          <DialogDescription>
            Acara langsung tampil di halaman Jelajah setelah disimpan.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="ev-title">Judul acara</Label>
            <Input id="ev-title" value={form.title} onChange={(e) => set("title", e.target.value)} {...aria("title")} />
            {err("title")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ev-category">Jenis kegiatan</Label>
            <Select value={form.category} onValueChange={(v) => set("category", v as Category)}>
              <SelectTrigger id="ev-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ev-organizer">Penyelenggara</Label>
            <Input id="ev-organizer" value={form.organizer} onChange={(e) => set("organizer", e.target.value)} {...aria("organizer")} />
            {err("organizer")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ev-date">Tanggal</Label>
            <Input id="ev-date" type="date" value={form.date} onChange={(e) => set("date", e.target.value)} {...aria("date")} />
            {err("date")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ev-time">Waktu</Label>
            <Input id="ev-time" placeholder="09.00 – 12.00 WITA" value={form.time} onChange={(e) => set("time", e.target.value)} {...aria("time")} />
            {err("time")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ev-location">Lokasi</Label>
            <Input id="ev-location" value={form.location} onChange={(e) => set("location", e.target.value)} {...aria("location")} />
            {err("location")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ev-mode">Pelaksanaan</Label>
            <Select value={form.mode} onValueChange={(v) => set("mode", v as EventMode)}>
              <SelectTrigger id="ev-mode">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MODES.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ev-quota">Kuota peserta</Label>
            <Input id="ev-quota" inputMode="numeric" value={quotaText} onChange={(e) => setQuotaText(e.target.value)} {...aria("quota")} />
            {err("quota")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ev-fee">Biaya</Label>
            <Input id="ev-fee" placeholder="Gratis" value={form.fee} onChange={(e) => set("fee", e.target.value)} />
          </div>

          <fieldset className="space-y-2 sm:col-span-2">
            <legend className="text-sm font-medium">Topik</legend>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((tag) => {
                const active = form.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      "rounded-full border-2 px-3 py-1 text-sm font-semibold transition-colors",
                      active
                        ? "border-ink bg-highlight text-highlight-foreground"
                        : "border-border bg-background hover:border-ink",
                    )}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            {err("tags")}
          </fieldset>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="ev-description">Deskripsi</Label>
            <Textarea id="ev-description" rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} {...aria("description")} />
            {err("description")}
          </div>

          <div className="flex items-center gap-3 sm:col-span-2">
            <Switch id="ev-featured" checked={form.featured} onCheckedChange={(v) => set("featured", v)} />
            <Label htmlFor="ev-featured">Tampilkan sebagai acara pilihan di beranda</Label>
          </div>

          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit">{event ? "Simpan perubahan" : "Tambah acara"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
