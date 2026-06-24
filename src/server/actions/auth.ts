"use server";

import {
  MAX_VERIFICATION_ATTEMPTS,
  VERIFICATION_CODE_TTL_MS,
  VERIFICATION_RESEND_COOLDOWN_MS,
} from "@/lib/auth/constants";
import {
  generateVerificationCode,
  hashVerificationCode,
} from "@/lib/auth/crypto";
import { createSession, destroySession } from "@/lib/auth/session";
import {
  isValidEmail,
  isValidVerificationCode,
  normalizeEmail,
} from "@/lib/auth/validation";
import { sendVerificationCode } from "@/lib/email/send-verification-code";
import { getUserRootNode, insertNode } from "@/lib/db/queries/nodes";
import {
  getUser,
  insertUser,
  markUserEmailVerified,
} from "@/lib/db/queries/users";
import {
  consumeVerificationCode,
  getActiveVerificationCode,
  incrementVerificationAttempts,
  insertVerificationCode,
} from "@/lib/db/queries/verification-codes";
import type { User } from "@/lib/stores/session";
import {
  DEFAULT_ROOT_NODE_DESCRIPTION,
  DEFAULT_ROOT_NODE_EMOJI,
  DEFAULT_ROOT_NODE_NAME,
} from "@/server/actions/auth.consts";

type ActionResult = { success: true } | { success: false; error: string };

type VerifyResult =
  | { success: true; user: User; redirectTo: string }
  | { success: false; error: string };

async function issueVerificationCode(input: {
  email: string;
  purpose: "signin" | "signup";
  name?: string;
}) {
  const existing = await getActiveVerificationCode(input.email, input.purpose);

  if (
    existing &&
    Date.now() - existing.createdAt.getTime() < VERIFICATION_RESEND_COOLDOWN_MS
  ) {
    return {
      success: false as const,
      error: "Please wait a minute before requesting another code.",
    };
  }

  const code = generateVerificationCode();
  const expiresAt = new Date(Date.now() + VERIFICATION_CODE_TTL_MS);

  await insertVerificationCode({
    email: input.email,
    codeHash: hashVerificationCode(code, input.email),
    purpose: input.purpose,
    name: input.name,
    expiresAt,
  });

  await sendVerificationCode({
    email: input.email,
    code,
    purpose: input.purpose,
  });

  return { success: true as const };
}

export async function requestSignInCode(email: string): Promise<ActionResult> {
  const normalizedEmail = normalizeEmail(email);

  if (!isValidEmail(normalizedEmail)) {
    return { success: false, error: "Enter a valid email address." };
  }

  const user = await getUser(normalizedEmail);
  if (!user) {
    return {
      success: true,
    };
  }

  return issueVerificationCode({
    email: normalizedEmail,
    purpose: "signin",
  });
}

export async function requestSignUpCode(
  email: string,
  name: string,
): Promise<ActionResult> {
  const normalizedEmail = normalizeEmail(email);
  const trimmedName = name.trim();

  if (!trimmedName) {
    return { success: false, error: "Enter your name." };
  }

  if (!isValidEmail(normalizedEmail)) {
    return { success: false, error: "Enter a valid email address." };
  }

  const existingUser = await getUser(normalizedEmail);
  if (existingUser) {
    return {
      success: false,
      error: "An account with that email already exists. Try signing in.",
    };
  }

  return issueVerificationCode({
    email: normalizedEmail,
    purpose: "signup",
    name: trimmedName,
  });
}

async function verifyCode(input: {
  email: string;
  code: string;
  purpose: "signin" | "signup";
}): Promise<VerifyResult> {
  const normalizedEmail = normalizeEmail(input.email);
  const code = input.code.trim();

  if (!isValidEmail(normalizedEmail)) {
    return { success: false, error: "Enter a valid email address." };
  }

  if (!isValidVerificationCode(code)) {
    return { success: false, error: "Enter the 6-digit code from your email." };
  }

  const activeCode = await getActiveVerificationCode(
    normalizedEmail,
    input.purpose,
  );

  if (!activeCode) {
    return {
      success: false,
      error: "That code is invalid or expired. Request a new one.",
    };
  }

  if (activeCode.attempts >= MAX_VERIFICATION_ATTEMPTS) {
    return {
      success: false,
      error: "Too many attempts. Request a new code.",
    };
  }

  const codeHash = hashVerificationCode(code, normalizedEmail);
  if (codeHash !== activeCode.codeHash) {
    await incrementVerificationAttempts(activeCode.id);
    return { success: false, error: "Incorrect code. Try again." };
  }

  await consumeVerificationCode(activeCode.id);

  if (input.purpose === "signin") {
    const user = await getUser(normalizedEmail);
    if (!user) {
      return { success: false, error: "No account found for that email." };
    }

    await createSession(user.id);

    const rootNode = await getUserRootNode(user.id);
    return {
      success: true,
      user,
      redirectTo: `/${rootNode?.id}`,
    };
  }

  const existingUser = await getUser(normalizedEmail);
  if (existingUser) {
    return {
      success: false,
      error: "An account with that email already exists. Try signing in.",
    };
  }

  const user = await insertUser(normalizedEmail, activeCode.name ?? "");
  await markUserEmailVerified(user.id);

  const node = await insertNode({
    userId: user.id,
    name: DEFAULT_ROOT_NODE_NAME,
    emoji: DEFAULT_ROOT_NODE_EMOJI,
    description: DEFAULT_ROOT_NODE_DESCRIPTION,
    isRoot: true,
    parentId: null,
  });

  await createSession(user.id);

  return {
    success: true,
    user,
    redirectTo: `/${node.id}`,
  };
}

export async function verifySignInCode(
  email: string,
  code: string,
): Promise<VerifyResult> {
  return verifyCode({ email, code, purpose: "signin" });
}

export async function verifySignUpCode(
  email: string,
  code: string,
): Promise<VerifyResult> {
  return verifyCode({ email, code, purpose: "signup" });
}

export async function signOut() {
  await destroySession();
}
