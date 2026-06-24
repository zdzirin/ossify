"use server";

import { and, eq, InferInsertModel } from "drizzle-orm";

import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { nodes } from "../schema";

export async function getNodes(userId?: string) {
  const user = await requireUser();

  if (userId && userId !== user.id) {
    throw new Error("Forbidden");
  }

  return db.select().from(nodes).where(eq(nodes.userId, user.id));
}

export async function insertNode(node: InferInsertModel<typeof nodes>) {
  const result = await db.insert(nodes).values(node).returning();
  if (!result[0]) {
    throw new Error("Failed to create node");
  }
  return result[0];
}

export async function updateNode(
  nodeId: string,
  data: Pick<InferInsertModel<typeof nodes>, "name" | "emoji" | "description">,
) {
  const user = await requireUser();
  const existing = await getNode(nodeId);

  if (!existing || existing.userId !== user.id) {
    throw new Error("Forbidden");
  }

  const result = await db
    .update(nodes)
    .set(data)
    .where(eq(nodes.id, nodeId))
    .returning();

  if (!result[0]) {
    throw new Error("Failed to update node");
  }

  return result[0];
}

export async function getNode(nodeId: string) {
  const result = await db.query.nodes.findFirst({
    where: eq(nodes.id, nodeId),
  });

  return result;
}

export async function getUserRootNode(userId: string) {
  return db.query.nodes.findFirst({
    where: and(eq(nodes.userId, userId), eq(nodes.isRoot, true)),
  });
}
