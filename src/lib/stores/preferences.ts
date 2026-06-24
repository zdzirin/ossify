import { create } from "zustand";
import { persist } from "zustand/middleware";

export type NewNoteDestination = "current-node" | "inbox";

type UserPreferencesState = {
  newNoteDestination: NewNoteDestination;
  setNewNoteDestination: (destination: NewNoteDestination) => void;
};

export const usePreferencesStore = create<UserPreferencesState>()(
  persist(
    (set) => ({
      newNoteDestination: "current-node",
      setNewNoteDestination: (newNoteDestination) => set({ newNoteDestination }),
    }),
    { name: "ossify-preferences" },
  ),
);

export const useNewNoteDestination = () =>
  usePreferencesStore((state) => state.newNoteDestination);
