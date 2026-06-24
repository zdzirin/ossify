"use server";

import { InferSelectModel } from "drizzle-orm";

import { requireUser } from "@/lib/auth/session";
import { insertItem } from "@/lib/db/queries/items";
import { items } from "@/lib/db/schema";
import { getNode } from "@/lib/db/queries/nodes";

type CreateItemResult =
  | { success: true; item: InferSelectModel<typeof items> }
  | { success: false; error: string };

export async function createItem(input: {
  nodeId: string;
  title?: string;
  content?: string;
}): Promise<CreateItemResult> {
  const user = await requireUser();

  let title = input.title?.trim() || null;
  const content = input.content?.trim() || null;

  if (!title && !content) {
    return { success: false, error: "Title or content is required" };
  }

  if (!title && content) {
    title = content.slice(0, 40).trim();
  }

  if (input.nodeId) {
    const node = await getNode(input.nodeId);
    if (!node || node.userId !== user.id) {
      return { success: false, error: "Invalid node" };
    }
  }

  const item = await insertItem({
    nodeId: input.nodeId || null,
    title,
    content,
  });

  return { success: true, item };
}
