import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import type { InferSelectModel } from "drizzle-orm";
import { items } from "@/lib/db/schema";
import { getItems } from "@/lib/db/queries/items";

export type Note = InferSelectModel<typeof items>;

type NotesState = {
  notes: Note[];
  userId: string | null;
  loading: boolean;
  error: string | null;
  setNotes: (notes: Note[], userId: string) => void;
  addNote: (note: Note) => void;
  removeNote: (id: string) => void;
  reset: () => void;
  loadNotes: (userId: string) => Promise<void>;
};

const initialState = {
  notes: [] as Note[],
  userId: null as string | null,
  loading: false,
  error: null as string | null,
};

export const useNotesStore = create<NotesState>((set, get) => ({
  ...initialState,

  setNotes: (notes, userId) =>
    set({ notes, userId, loading: false, error: null }),

  addNote: (note) =>
    set((state) =>
      state.userId === note.userId ? { notes: [note, ...state.notes] } : state,
    ),

  removeNote: (id) =>
    set((state) => ({
      notes: state.notes.filter((note) => note.id !== id),
    })),

  reset: () => set(initialState),

  loadNotes: async (userId) => {
    const { userId: currentUserId } = get();
    if (currentUserId !== userId) {
      set({ ...initialState, loading: true });
    } else {
      set({ loading: true, error: null });
    }

    try {
      const notes = await getItems(userId);
      set({ notes, userId, loading: false, error: null });
    } catch {
      set({
        loading: false,
        error: "Failed to load notes",
      });
    }
  },
}));

export const useNotes = () => useNotesStore((state) => state.notes);
export const useInbox = () =>
  useNotesStore(
    useShallow((state) => state.notes.filter((note) => note.nodeId === null)),
  );
