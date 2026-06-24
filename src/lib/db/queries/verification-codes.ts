import "server-only";

import { and, desc, eq, gt, isNull } from "drizzle-orm";

import { db } from "@/lib/db";
import { verificationCodes } from "@/lib/db/schema";

export async function insertVerificationCode(input: {
  email: string;
  codeHash: string;
  purpose: "signin" | "signup";
  name?: string;
  expiresAt: Date;
}) {
  const result = await db
    .insert(verificationCodes)
    .values({
      email: input.email,
      codeHash: input.codeHash,
      purpose: input.purpose,
      name: input.name,
      expiresAt: input.expiresAt,
    })
    .returning();

  if (!result[0]) {
    throw new Error("Failed to create verification code");
  }

  return result[0];
}

export async function getActiveVerificationCode(
  email: string,
  purpose: "signin" | "signup",
) {
  return db.query.verificationCodes.findFirst({
    where: and(
      eq(verificationCodes.email, email),
      eq(verificationCodes.purpose, purpose),
      isNull(verificationCodes.consumedAt),
      gt(verificationCodes.expiresAt, new Date()),
    ),
    orderBy: [desc(verificationCodes.createdAt)],
  });
}

export async function consumeVerificationCode(id: string) {
  await db
    .update(verificationCodes)
    .set({ consumedAt: new Date() })
    .where(eq(verificationCodes.id, id));
}

export async function incrementVerificationAttempts(id: string) {
  const existing = await db.query.verificationCodes.findFirst({
    where: eq(verificationCodes.id, id),
  });

  if (!existing) return;

  await db
    .update(verificationCodes)
    .set({ attempts: existing.attempts + 1 })
    .where(eq(verificationCodes.id, id));
}
