"use server";

import { db } from "@/lib/db";
import { users } from "../schema";
import { eq } from "drizzle-orm";

export async function insertUser(email: string, name: string) {
  const userResult = await db.insert(users).values({ email, name }).returning();
  if (!userResult[0]) {
    throw new Error("Failed to create user");
  }
  return userResult[0];
}

export async function getUser(email: string) {
  const result = await db.query.users.findFirst({
    where: eq(users.email, email),
  });
  return result;
}

export async function getUserById(id: string) {
  return db.query.users.findFirst({
    where: eq(users.id, id),
  });
}

export async function markUserEmailVerified(userId: string) {
  const result = await db
    .update(users)
    .set({ emailVerifiedAt: new Date() })
    .where(eq(users.id, userId))
    .returning();

  if (!result[0]) {
    throw new Error("Failed to verify user email");
  }

  return result[0];
}
