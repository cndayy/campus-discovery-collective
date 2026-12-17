import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  SEED_EVENTS,
  SEED_REGISTRATIONS,
  SEED_SAVED,
  SEED_USERS,
  type AppUser,
  type CampusEvent,
  type Registration,
} from "@/data/mock";
import { registrationStatus, todayISO } from "@/lib/event-rules";

const STORAGE_KEY = "eventmatch:v1";

interface PersistedState {
  currentUserId: string | null;
  users: AppUser[];
  events: CampusEvent[];
  registrations: Registration[];
  saved: Registration[];
}

const seedState = (): PersistedState => ({
  currentUserId: null,
  users: SEED_USERS,
  events: SEED_EVENTS,
  registrations: SEED_REGISTRATIONS,
  saved: SEED_SAVED,
});

export type EventInput = Omit<CampusEvent, "id" | "baseRegistered">;

interface RegisterResult {
  ok: boolean;
  message: string;
}

interface AppStore extends PersistedState {
  /** false sampai data tersimpan di perangkat selesai dibaca */
  ready: boolean;
  user: AppUser | null;
  login: (email: string, password: string) => AppUser | null;
  logout: () => void;
  setInterests: (interests: string[]) => void;
  registeredCount: (eventId: string) => number;
  isRegistered: (eventId: string) => boolean;
  isSaved: (eventId: string) => boolean;
  register: (eventId: string) => RegisterResult;
  cancelRegistration: (eventId: string) => void;
  toggleSave: (eventId: string) => boolean;
  addEvent: (input: EventInput) => void;
  updateEvent: (id: string, input: EventInput) => void;
  deleteEvent: (id: string) => void;
  resetData: () => void;
}

const StoreContext = createContext<AppStore | null>(null);

function isPersisted(value: unknown): value is PersistedState {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    Array.isArray(v["users"]) &&
    Array.isArray(v["events"]) &&
    Array.isArray(v["registrations"]) &&
    Array.isArray(v["saved"])
  );
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(seedState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isPersisted(parsed)) setState(parsed);
      }
    } catch {
      // Data tersimpan rusak atau tidak bisa dibaca: pakai data contoh.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Penyimpanan penuh atau diblokir: aplikasi tetap berjalan tanpa menyimpan.
    }
  }, [state, ready]);

  const user = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );

  const registeredCount = useCallback(
    (eventId: string) => {
      const event = state.events.find((e) => e.id === eventId);
      const own = state.registrations.filter((r) => r.eventId === eventId).length;
      return (event?.baseRegistered ?? 0) + own;
    },
    [state.events, state.registrations],
  );

  const store = useMemo<AppStore>(() => {
    const userId = state.currentUserId;
    const has = (list: Registration[], eventId: string) =>
      userId !== null && list.some((r) => r.userId === userId && r.eventId === eventId);

    return {
      ...state,
      ready,
      user,
      registeredCount,
      login: (email, password) => {
        const found = state.users.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
        );
        if (!found) return null;
        setState((s) => ({ ...s, currentUserId: found.id }));
        return found;
      },
      logout: () => setState((s) => ({ ...s, currentUserId: null })),
      setInterests: (interests) => {
        if (!userId) return;
        setState((s) => ({
          ...s,
          users: s.users.map((u) => (u.id === userId ? { ...u, interests } : u)),
        }));
      },
      isRegistered: (eventId) => has(state.registrations, eventId),
      isSaved: (eventId) => has(state.saved, eventId),
      register: (eventId) => {
        const event = state.events.find((e) => e.id === eventId);
        if (!userId || !user || !event) {
          return { ok: false, message: "Masuk dulu untuk mendaftar." };
        }
        if (user.role !== "mahasiswa") {
          return { ok: false, message: "Hanya akun mahasiswa yang bisa mendaftar." };
        }
        if (has(state.registrations, eventId)) {
          return { ok: false, message: "Kamu sudah terdaftar di acara ini." };
        }
        const status = registrationStatus(event, registeredCount(eventId), todayISO());
        if (status === "closed") return { ok: false, message: "Pendaftaran sudah ditutup." };
        if (status === "full") return { ok: false, message: "Kuota acara ini sudah penuh." };
        setState((s) => ({ ...s, registrations: [...s.registrations, { userId, eventId }] }));
        return { ok: true, message: "Pendaftaran berhasil." };
      },
      cancelRegistration: (eventId) => {
        if (!userId) return;
        setState((s) => ({
          ...s,
          registrations: s.registrations.filter(
            (r) => !(r.userId === userId && r.eventId === eventId),
          ),
        }));
      },
      toggleSave: (eventId) => {
        if (!userId) return false;
        const already = has(state.saved, eventId);
        setState((s) => ({
          ...s,
          saved: already
            ? s.saved.filter((r) => !(r.userId === userId && r.eventId === eventId))
            : [...s.saved, { userId, eventId }],
        }));
        return !already;
      },
      addEvent: (input) => {
        const id = `evt-${Date.now().toString(36)}`;
        setState((s) => ({ ...s, events: [{ ...input, id, baseRegistered: 0 }, ...s.events] }));
      },
      updateEvent: (id, input) => {
        setState((s) => ({
          ...s,
          events: s.events.map((e) => (e.id === id ? { ...e, ...input } : e)),
        }));
      },
      deleteEvent: (id) => {
        setState((s) => ({
          ...s,
          events: s.events.filter((e) => e.id !== id),
          registrations: s.registrations.filter((r) => r.eventId !== id),
          saved: s.saved.filter((r) => r.eventId !== id),
        }));
      },
      resetData: () => setState((s) => ({ ...seedState(), currentUserId: s.currentUserId })),
    };
  }, [state, ready, user, registeredCount]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useAppStore(): AppStore {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useAppStore harus dipakai di dalam AppStoreProvider");
  return store;
}
