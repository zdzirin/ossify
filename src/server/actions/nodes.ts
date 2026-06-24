"use server";

import type { InferSelectModel } from "drizzle-orm";

import { requireUser } from "@/lib/auth/session";
import { getNode, insertNode, updateNode as persistNode } from "@/lib/db/queries/nodes";
import { nodes } from "@/lib/db/schema";

type CreateNodeResult =
  | { success: true; node: InferSelectModel<typeof nodes> }
  | { success: false; error: string };

type UpdateNodeResult =
  | { success: true; node: InferSelectModel<typeof nodes> }
  | { success: false; error: string };

export async function createNode(input: {
  name: string;
  description?: string;
  parentId: string;
}): Promise<CreateNodeResult> {
  const user = await requireUser();

  const name = input.name.trim();
  if (!name) {
    return { success: false, error: "Name is required" };
  }

  const parent = await getNode(input.parentId);
  if (!parent || parent.userId !== user.id) {
    return { success: false, error: "Invalid parent node" };
  }

  const node = await insertNode({
    userId: user.id,
    name,
    description: input.description?.trim() || null,
    isRoot: false,
    parentId: input.parentId,
  });

  return { success: true, node };
}

export async function updateNode(input: {
  id: string;
  name: string;
  emoji?: string;
  description?: string;
}): Promise<UpdateNodeResult> {
  const user = await requireUser();

  const name = input.name.trim();
  if (!name) {
    return { success: false, error: "Name is required" };
  }

  const existing = await getNode(input.id);
  if (!existing || existing.userId !== user.id) {
    return { success: false, error: "Node not found" };
  }

  const node = await persistNode(input.id, {
    name,
    emoji: input.emoji?.trim() || null,
    description: input.description?.trim() || null,
  });

  return { success: true, node };
}
