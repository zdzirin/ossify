"use server";

import { eq, InferInsertModel, desc } from "drizzle-orm";

import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { items } from "../schema";
import { getNode } from "./nodes";

export async function getItems(userId?: string) {
  const user = await requireUser();

  if (userId && userId !== user.id) {
    throw new Error("Forbidden");
  }

  return db.select().from(items).where(eq(items.userId, user.id));
}

export async function getItemsByNodeId(nodeId: string) {
  const user = await requireUser();

  const node = await getNode(nodeId);
  if (!node || node.userId !== user.id) {
    throw new Error("Forbidden");
  }

  return db
    .select()
    .from(items)
    .where(eq(items.nodeId, nodeId))
    .orderBy(desc(items.createdAt));
}

export async function insertItem(
  item: Omit<InferInsertModel<typeof items>, "userId">,
) {
  const user = await requireUser();

  const result = await db
    .insert(items)
    .values({
      ...item,
      userId: user.id,
    })
    .returning();

  return result[0];
}

export async function deleteItem(id: string) {
  const user = await requireUser();
  const existing = await db.query.items.findFirst({
    where: eq(items.id, id),
  });

  if (!existing || existing.userId !== user.id) {
    throw new Error("Forbidden");
  }

  await db.delete(items).where(eq(items.id, id));
}
