"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useSessionStore } from "@/lib/stores/session";
import { signOut } from "@/server/actions/auth";

export function SignOutButton() {
  const [loading, setLoading] = useState(false);
  const clearSession = useSessionStore((state) => state.clearSession);
  const router = useRouter();

  const handleSignOut = async () => {
    setLoading(true);

    try {
      await signOut();
      clearSession();
      router.push("/signin");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      className="text-left text-sm text-muted-foreground hover:text-foreground disabled:opacity-50"
      disabled={loading}
      onClick={handleSignOut}
    >
      {loading ? "Signing out..." : "Sign out"}
    </button>
  );
}
