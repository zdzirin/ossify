"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Pencil, Save } from "lucide-react";

import type { Node } from "@/lib/stores/nodes";
import { useNodesStore } from "@/lib/stores/nodes";
import { updateNode } from "@/server/actions/nodes";
import {
  ResponsiveDialog,
  ResponsiveDialogTrigger,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
  ResponsiveDialogClose,
} from "./ui/responsive-dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";

type EditNodeDialogProps = {
  node: Pick<Node, "id" | "emoji" | "name" | "description">;
};

export function EditNodeDialog({ node }: EditNodeDialogProps) {
  const router = useRouter();
  const updateNodeInStore = useNodesStore((state) => state.updateNode);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emoji, setEmoji] = useState(node.emoji ?? "");
  const [name, setName] = useState(node.name);
  const [description, setDescription] = useState(node.description ?? "");

  useEffect(() => {
    if (!open) return;

    setEmoji(node.emoji ?? "");
    setName(node.name);
    setDescription(node.description ?? "");
  }, [open, node]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const result = await updateNode({
        id: node.id,
        name,
        emoji,
        description,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      updateNodeInStore(result.node);
      setOpen(false);
      toast.success("Node updated");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={setOpen}>
      <ResponsiveDialogTrigger>
        <Button>
          <Pencil />
          Edit
        </Button>
      </ResponsiveDialogTrigger>
      <ResponsiveDialogContent>
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>Edit Node</ResponsiveDialogTitle>
        </ResponsiveDialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="mb-1" htmlFor="emoji">
              Emoji
            </Label>
            <Input
              id="emoji"
              name="emoji"
              placeholder="👋"
              maxLength={8}
              value={emoji}
              onChange={(event) => setEmoji(event.target.value)}
            />
          </div>
          <div>
            <Label className="mb-1" htmlFor="name">
              Name
            </Label>
            <Input
              id="name"
              name="name"
              placeholder="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div>
            <Label className="mb-1" htmlFor="description">
              Description
            </Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Description"
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
        </div>
        <ResponsiveDialogFooter>
          <ResponsiveDialogClose>
            <Button variant="outline">Cancel</Button>
          </ResponsiveDialogClose>
          <Button onClick={handleSave} disabled={loading || !name.trim()}>
            <Save /> {loading ? "Saving..." : "Save"}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
