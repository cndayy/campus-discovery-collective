import type { CampusEvent } from "@/data/mock";

/** Persentase kecocokan: berapa bagian topik acara yang termasuk minat mahasiswa. */
export function matchScore(interests: readonly string[], tags: readonly string[]): number {
  if (interests.length === 0 || tags.length === 0) return 0;
  const matched = tags.filter((tag) => interests.includes(tag)).length;
  return Math.round((matched / tags.length) * 100);
}

export function spotsLeft(event: Pick<CampusEvent, "quota">, registered: number): number {
  return Math.max(0, event.quota - registered);
}

export type RegistrationStatus = "open" | "full" | "closed";

/** Pendaftaran tutup setelah tanggal acara lewat, dan penuh saat kuota habis. */
export function registrationStatus(
  event: Pick<CampusEvent, "quota" | "date">,
  registered: number,
  today: string,
): RegistrationStatus {
  if (event.date < today) return "closed";
  if (registered >= event.quota) return "full";
  return "open";
}

export function todayISO(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const longDate = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const monthShort = new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "UTC" });

function toDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function formatDate(iso: string): string {
  const date = toDate(iso);
  return Number.isNaN(date.getTime()) ? iso : longDate.format(date);
}

export function dateParts(iso: string): { day: string; month: string } {
  const date = toDate(iso);
  if (Number.isNaN(date.getTime())) return { day: "–", month: "" };
  return { day: String(date.getUTCDate()), month: monthShort.format(date).replace(".", "") };
}
