import { create } from "zustand";
import type { InferSelectModel } from "drizzle-orm";

import { getNodes } from "@/lib/db/queries/nodes";
import { nodes } from "@/lib/db/schema";

export type Node = InferSelectModel<typeof nodes>;

type NodesState = {
  nodes: Node[];
  userId: string | null;
  loading: boolean;
  error: string | null;
  setNodes: (nodes: Node[], userId: string) => void;
  addNode: (node: Node) => void;
  updateNode: (node: Node) => void;
  removeNode: (id: string) => void;
  reset: () => void;
  loadNodes: (userId: string) => Promise<void>;
};

const initialState = {
  nodes: [] as Node[],
  userId: null as string | null,
  loading: false,
  error: null as string | null,
};

export const useNodesStore = create<NodesState>((set, get) => ({
  ...initialState,

  setNodes: (nodes, userId) =>
    set({ nodes, userId, loading: false, error: null }),

  addNode: (node) =>
    set((state) =>
      state.userId === node.userId
        ? { nodes: [...state.nodes, node] }
        : state,
    ),

  updateNode: (node) =>
    set((state) =>
      state.userId === node.userId
        ? {
            nodes: state.nodes.map((existing) =>
              existing.id === node.id ? node : existing,
            ),
          }
        : state,
    ),

  removeNode: (id) =>
    set((state) => ({
      nodes: state.nodes.filter((node) => node.id !== id),
    })),

  reset: () => set(initialState),

  loadNodes: async (userId) => {
    const { userId: currentUserId } = get();
    if (currentUserId !== userId) {
      set({ ...initialState, loading: true });
    } else {
      set({ loading: true, error: null });
    }

    try {
      const nodes = await getNodes(userId);
      set({ nodes, userId, loading: false, error: null });
    } catch {
      set({
        loading: false,
        error: "Failed to load nodes",
      });
    }
  },
}));

export const useNodes = () => useNodesStore((state) => state.nodes);
