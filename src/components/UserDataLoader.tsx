"use client";

import { useEffect } from "react";
import { useNotesStore } from "@/lib/stores/notes";
import { useNodesStore } from "@/lib/stores/nodes";

export function UserDataLoader({ userId }: { userId: string }) {
  const loadNodes = useNodesStore((state) => state.loadNodes);
  const loadNotes = useNotesStore((state) => state.loadNotes);

  useEffect(() => {
    loadNodes(userId);
    loadNotes(userId);
  }, [userId, loadNodes, loadNotes]);

  return null;
}
