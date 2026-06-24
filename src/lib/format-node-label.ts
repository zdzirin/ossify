import type { Node } from "@/lib/stores/nodes";

export function formatNodeLabel(nodeId: string, nodes: Node[]): string {
  if (!nodeId) return "📥 Inbox";

  const node = nodes.find((node) => node.id === nodeId);
  if (!node) return "";

  return [node.emoji, node.name].filter(Boolean).join(" ");
}
