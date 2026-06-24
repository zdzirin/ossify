"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  matchesKeyboardShortcut,
  type KeyboardShortcutDefinition,
} from "@/lib/keyboard-shortcuts";

type KeyboardShortcutsContextValue = {
  register: (shortcut: KeyboardShortcutDefinition) => void;
  unregister: (id: string) => void;
  shortcuts: ReadonlyMap<string, KeyboardShortcutDefinition>;
};

const KeyboardShortcutsContext =
  createContext<KeyboardShortcutsContextValue | null>(null);

export function useKeyboardShortcuts() {
  const context = useContext(KeyboardShortcutsContext);
  if (context === null) {
    throw new Error(
      "useKeyboardShortcuts must be used within KeyboardShortcutsProvider",
    );
  }
  return context;
}

export function KeyboardShortcutsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const shortcutsRef = useRef(new Map<string, KeyboardShortcutDefinition>());
  const [shortcuts, setShortcuts] = useState<
    ReadonlyMap<string, KeyboardShortcutDefinition>
  >(new Map());

  const syncShortcuts = useCallback(() => {
    setShortcuts(new Map(shortcutsRef.current));
  }, []);

  const register = useCallback(
    (shortcut: KeyboardShortcutDefinition) => {
      shortcutsRef.current.set(shortcut.id, shortcut);
      syncShortcuts();
    },
    [syncShortcuts],
  );

  const unregister = useCallback(
    (id: string) => {
      shortcutsRef.current.delete(id);
      syncShortcuts();
    },
    [syncShortcuts],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const registered = [...shortcutsRef.current.values()].sort(
        (left, right) => (right.priority ?? 0) - (left.priority ?? 0),
      );

      for (const shortcut of registered) {
        if (!matchesKeyboardShortcut(event, shortcut)) {
          continue;
        }

        const preventDefault =
          shortcut.preventDefault ?? Boolean(shortcut.metaOrCtrl);

        if (preventDefault) {
          event.preventDefault();
        }

        shortcut.handler(event);
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const value = useMemo(
    () => ({ register, unregister, shortcuts }),
    [register, unregister, shortcuts],
  );

  return (
    <KeyboardShortcutsContext.Provider value={value}>
      {children}
    </KeyboardShortcutsContext.Provider>
  );
}
