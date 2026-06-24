export type KeyboardShortcutDefinition = {
  id: string;
  key: string;
  metaOrCtrl?: boolean;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  handler: (event: KeyboardEvent) => void;
  preventDefault?: boolean;
  ignoreInputs?: boolean;
  description?: string;
  when?: () => boolean;
  priority?: number;
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

export function matchesKeyboardShortcut(
  event: KeyboardEvent,
  shortcut: KeyboardShortcutDefinition,
): boolean {
  if (event.key.toLowerCase() !== shortcut.key.toLowerCase()) {
    return false;
  }

  if (shortcut.metaOrCtrl && !(event.metaKey || event.ctrlKey)) {
    return false;
  }

  if (
    shortcut.metaKey !== undefined &&
    event.metaKey !== shortcut.metaKey
  ) {
    return false;
  }

  if (
    shortcut.ctrlKey !== undefined &&
    event.ctrlKey !== shortcut.ctrlKey
  ) {
    return false;
  }

  if (
    shortcut.shiftKey !== undefined &&
    event.shiftKey !== shortcut.shiftKey
  ) {
    return false;
  }

  if (shortcut.altKey !== undefined && event.altKey !== shortcut.altKey) {
    return false;
  }

  const ignoreInputs =
    shortcut.ignoreInputs ?? !shortcut.metaOrCtrl;

  if (ignoreInputs && isEditableTarget(event.target)) {
    return false;
  }

  if (shortcut.when && !shortcut.when()) {
    return false;
  }

  return true;
}

export function formatShortcutLabel(
  shortcut: Pick<
    KeyboardShortcutDefinition,
    "key" | "metaOrCtrl" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey"
  >,
): string {
  const parts: string[] = [];
  const isMac =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad|iPod/.test(navigator.platform);

  if (shortcut.metaOrCtrl) {
    parts.push(isMac ? "⌘" : "Ctrl");
  } else {
    if (shortcut.metaKey) parts.push("⌘");
    if (shortcut.ctrlKey) parts.push("Ctrl");
  }

  if (shortcut.altKey) parts.push(isMac ? "⌥" : "Alt");
  if (shortcut.shiftKey) parts.push("⇧");

  parts.push(shortcut.key.length === 1 ? shortcut.key.toUpperCase() : shortcut.key);

  return parts.join(isMac ? "" : "+");
}
