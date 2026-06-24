"use client";

import { useEffect, useRef } from "react";

import { useKeyboardShortcuts } from "@/components/KeyboardShortcutsProvider";
import type { KeyboardShortcutDefinition } from "@/lib/keyboard-shortcuts";

export function useKeyboardShortcut({
  handler,
  when,
  ...definition
}: KeyboardShortcutDefinition) {
  const { register, unregister } = useKeyboardShortcuts();
  const handlerRef = useRef(handler);
  const whenRef = useRef(when);
  handlerRef.current = handler;
  whenRef.current = when;

  useEffect(() => {
    register({
      ...definition,
      when: () => !whenRef.current || whenRef.current(),
      handler: (event) => handlerRef.current(event),
    });

    return () => unregister(definition.id);
  }, [
    register,
    unregister,
    definition.id,
    definition.key,
    definition.metaOrCtrl,
    definition.metaKey,
    definition.ctrlKey,
    definition.shiftKey,
    definition.altKey,
    definition.preventDefault,
    definition.ignoreInputs,
    definition.description,
    definition.priority,
  ]);
}
