"use client";

import { useEffect } from "react";

import { useSessionStore, type User } from "@/lib/stores/session";

type SessionHydratorProps = {
  user: User;
};

export function SessionHydrator({ user }: SessionHydratorProps) {
  const setUser = useSessionStore((state) => state.setUser);

  useEffect(() => {
    setUser(user);
  }, [setUser, user]);

  return null;
}
