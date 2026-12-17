import { Flag, Hammer, Mic2, PartyPopper, Trophy, type LucideIcon } from "lucide-react";

import type { Category } from "@/data/mock";

export interface CategoryMeta {
  id: Category;
  label: string;
  plural: string;
  blurb: string;
  icon: LucideIcon;
  /** Kelas warna latar untuk kategori ini */
  bg: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "seminar",
    label: "Seminar",
    plural: "Seminar",
    blurb: "Dengar langsung dari praktisi dan akademisi.",
    icon: Mic2,
    bg: "bg-cat-seminar",
  },
  {
    id: "workshop",
    label: "Workshop",
    plural: "Workshop",
    blurb: "Belajar sambil praktik, pulang bawa karya.",
    icon: Hammer,
    bg: "bg-cat-workshop",
  },
  {
    id: "lomba",
    label: "Lomba",
    plural: "Lomba",
    blurb: "Uji kemampuan dan kejar prestasi.",
    icon: Trophy,
    bg: "bg-cat-lomba",
  },
  {
    id: "organisasi",
    label: "Organisasi",
    plural: "Organisasi",
    blurb: "Gabung BEM, himpunan, dan UKM.",
    icon: Flag,
    bg: "bg-cat-organisasi",
  },
  {
    id: "kegiatan",
    label: "Kegiatan",
    plural: "Kegiatan kampus",
    blurb: "Relawan, festival, dan acara seru lainnya.",
    icon: PartyPopper,
    bg: "bg-cat-kegiatan",
  },
];

const FALLBACK: CategoryMeta = {
  id: "kegiatan",
  label: "Kegiatan",
  plural: "Kegiatan kampus",
  blurb: "",
  icon: PartyPopper,
  bg: "bg-cat-kegiatan",
};

export function categoryMeta(id: string): CategoryMeta {
  return CATEGORIES.find((c) => c.id === id) ?? FALLBACK;
}
