import "server-only";

import { createHash, randomInt } from "node:crypto";

export function generateVerificationCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function hashVerificationCode(code: string, email: string): string {
  return createHash("sha256").update(`${email}:${code}`).digest("hex");
}
