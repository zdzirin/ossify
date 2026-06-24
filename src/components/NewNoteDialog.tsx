"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";

import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut";
import { formatNodeLabel } from "@/lib/format-node-label";
import {
  useNewNoteDestination,
  usePreferencesStore,
  type NewNoteDestination,
} from "@/lib/stores/preferences";
import { useNodes } from "@/lib/stores/nodes";

import {
  Combobox,
  ComboboxItem,
  ComboboxContent,
  ComboboxInput,
  ComboboxList,
} from "./ui/combobox";
import {
  ResponsiveDialog,
  ResponsiveDialogTrigger,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
} from "./ui/responsive-dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";

import { FilePlusCorner, Plus } from "lucide-react";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { createItem } from "@/server/actions/items";
import { toast } from "sonner";
import { notExists } from "drizzle-orm";
import { useNotesStore } from "@/lib/stores/notes";

function getQuickDestination(
  nodeId: string,
  currentNodeId: string,
): NewNoteDestination | undefined {
  if (nodeId === "") return "inbox";
  if (nodeId === currentNodeId) return "current-node";
  return undefined;
}

function getNodeIdForDestination(
  destination: NewNoteDestination,
  currentNodeId: string,
): string {
  return destination === "inbox" ? "" : currentNodeId;
}

export function NewNoteDialog() {
  const { nodeId: currentNodeId } = useParams<{ nodeId: string }>();
  const nodes = useNodes();
  const addNote = useNotesStore((state) => state.addNote);
  const newNoteDestination = useNewNoteDestination();
  const setNewNoteDestination = usePreferencesStore(
    (state) => state.setNewNoteDestination,
  );

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState(currentNodeId);
  const [nodeInputValue, setNodeInputValue] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const getNodeLabel = (nodeId: string) => formatNodeLabel(nodeId, nodes);
  const quickDestination = getQuickDestination(selectedNodeId, currentNodeId);

  useKeyboardShortcut({
    id: "new-note",
    key: "n",
    metaOrCtrl: true,
    description: "New note",
    handler: () => setOpen(true),
  });

  useEffect(() => {
    if (!open) return;

    const frame = requestAnimationFrame(() => {
      contentRef.current?.focus();
    });

    return () => cancelAnimationFrame(frame);
  }, [open]);

  const applyNodeSelection = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    setNodeInputValue(getNodeLabel(nodeId));
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (nextOpen) {
      applyNodeSelection(
        getNodeIdForDestination(newNoteDestination, currentNodeId),
      );
    }
  };

  const handleDestinationChange = (destination: NewNoteDestination) => {
    setNewNoteDestination(destination);
    applyNodeSelection(getNodeIdForDestination(destination, currentNodeId));
  };

  const handleNodeValueChange = (value: string | null) => {
    const nodeId = value ?? "";
    applyNodeSelection(nodeId);

    const destination = getQuickDestination(nodeId, currentNodeId);
    if (destination) {
      setNewNoteDestination(destination);
    }
  };

  const handleCreate = async () => {
    if (loading) return;
    setLoading(true);

    if (!title.trim() && !content.trim()) {
      toast.error("Please enter a title or content");
      setLoading(false);
      return;
    }

    const result = await createItem({
      nodeId: selectedNodeId,
      title,
      content,
    });

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success("Note created!");
    addNote(result.item);
    setOpen(false);
    setLoading(false);
    setTitle("");
    setContent("");
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={handleOpenChange}>
      <ResponsiveDialogTrigger>
        <Button>
          <FilePlusCorner /> New Note
        </Button>
      </ResponsiveDialogTrigger>
      <ResponsiveDialogContent>
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>New Note</ResponsiveDialogTitle>
        </ResponsiveDialogHeader>
        <div className="space-y-4">
          <div className="space-y-3 border-b pb-4 mb-8">
            <Label htmlFor="node">Node</Label>
            <div className="flex flex-col gap-3">
              <div className="min-w-0 flex-1">
                <Combobox
                  value={selectedNodeId}
                  inputValue={nodeInputValue}
                  itemToStringLabel={getNodeLabel}
                  onValueChange={handleNodeValueChange}
                  onInputValueChange={setNodeInputValue}
                  disabled={loading}
                >
                  <ComboboxInput
                    id="node"
                    name="node"
                    placeholder="Select a node"
                  />
                  <ComboboxContent>
                    <ComboboxList>
                      {nodes.map((node) => (
                        <ComboboxItem key={node.id} value={node.id}>
                          {node.emoji} {node.name}
                        </ComboboxItem>
                      ))}
                      <ComboboxItem value="">📥 Inbox</ComboboxItem>
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>
              <RadioGroup
                value={quickDestination}
                onValueChange={(value) =>
                  handleDestinationChange(value as NewNoteDestination)
                }
                className="flex flex-row flex-wrap gap-4 sm:w-auto ml-2"
                disabled={loading}
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem
                    value="current-node"
                    id="new-note-current-node"
                  />
                  <Label htmlFor="new-note-current-node">Current node</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="inbox" id="new-note-inbox" />
                  <Label htmlFor="new-note-inbox">Inbox</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
          <Input
            name="title"
            placeholder="Title"
            disabled={loading}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            ref={contentRef}
            name="content"
            placeholder="Content"
            rows={30}
            disabled={loading}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>
        <ResponsiveDialogFooter>
          <Button variant="outline" disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={loading}>
            <Plus /> {loading ? "Creating..." : "Create"}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
