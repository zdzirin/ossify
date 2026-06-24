"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { FolderPlus, Plus } from "lucide-react";

import { formatNodeLabel } from "@/lib/format-node-label";
import { useNodes, useNodesStore } from "@/lib/stores/nodes";
import { createNode } from "@/server/actions/nodes";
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
  ResponsiveDialogClose,
} from "./ui/responsive-dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";

export function NewNodeDialog() {
  const { nodeId } = useParams<{ nodeId: string }>();
  const router = useRouter();
  const nodes = useNodes();
  const addNode = useNodesStore((state) => state.addNode);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [parentId, setParentId] = useState(nodeId);
  const [parentInputValue, setParentInputValue] = useState("");

  const getNodeLabel = (id: string) => formatNodeLabel(id, nodes);

  const resetForm = () => {
    setName("");
    setDescription("");
    setParentId(nodeId);
    setParentInputValue(getNodeLabel(nodeId));
  };

  const handleParentValueChange = (value: string | null) => {
    if (!value) return;

    setParentId(value);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (nextOpen) {
      setParentId(nodeId);
      setParentInputValue(getNodeLabel(nodeId));
      return;
    }

    resetForm();
  };

  const handleCreate = async () => {
    if (!parentId) {
      toast.error("Please select a parent node");
      return;
    }

    setLoading(true);
    try {
      const result = await createNode({ name, description, parentId });
      if (!result.success) {
        toast.error(result.error);
        return;
      }

      addNode(result.node);
      setOpen(false);
      resetForm();
      toast.success("Node created");
      router.push(`/${result.node.id}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ResponsiveDialog open={open} onOpenChange={handleOpenChange}>
      <ResponsiveDialogTrigger>
        <Button variant="outline">
          <FolderPlus /> New Node
        </Button>
      </ResponsiveDialogTrigger>
      <ResponsiveDialogContent>
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>New Node</ResponsiveDialogTitle>
        </ResponsiveDialogHeader>
        <div className="space-y-4">
          <div className="pb-4 mb-8 border-b">
            <Label className="mb-1" htmlFor="parent">
              Parent
            </Label>
            <Combobox
              value={parentId}
              inputValue={parentInputValue}
              itemToStringLabel={getNodeLabel}
              onValueChange={handleParentValueChange}
              onInputValueChange={setParentInputValue}
            >
              <ComboboxInput
                id="parent"
                name="parent"
                placeholder="Select a parent node"
              />
              <ComboboxContent>
                <ComboboxList>
                  {nodes.map((node) => (
                    <ComboboxItem key={node.id} value={node.id}>
                      {node.emoji} {node.name}
                    </ComboboxItem>
                  ))}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>
          <Input
            name="name"
            placeholder="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <Textarea
            name="description"
            placeholder="Description"
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        <ResponsiveDialogFooter>
          <ResponsiveDialogClose>
            <Button variant="outline">Cancel</Button>
          </ResponsiveDialogClose>
          <Button onClick={handleCreate} disabled={loading || !name.trim()}>
            <Plus /> {loading ? "Creating..." : "Create"}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
