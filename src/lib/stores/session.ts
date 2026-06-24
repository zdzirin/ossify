import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { InferSelectModel } from "drizzle-orm";
import { users } from "@/lib/db/schema";

export type User = InferSelectModel<typeof users>;

type SessionState = {
  user: User | null;
  setUser: (user: User) => void;
  clearSession: () => void;
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clearSession: () => set({ user: null }),
    }),
    { name: "ossify-session" },
  ),
);

export const useUser = () => useSessionStore((state) => state.user);
