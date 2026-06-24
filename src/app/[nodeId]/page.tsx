import { EditNodeDialog } from "@/components/EditNodeDialog";
import { getNode } from "@/lib/db/queries/nodes";
import { notFound } from "next/navigation";
import { getItemsByNodeId } from "@/lib/db/queries/items";

export default async function NodePage({
  params,
}: {
  params: Promise<{ nodeId: string }>;
}) {
  const { nodeId } = await params;
  const node = await getNode(nodeId);
  if (!node) return notFound();

  const notes = await getItemsByNodeId(nodeId);
  return (
    <main className="flex flex-1 flex-col p-4 md:p-6">
      <div className="flex gap-4 flex-col-reverse md:flex-row w-full justify-between mb-12">
        <div className="w-fit">
          <h1 className="font-heading text-3xl mb-2">
            <span className="mr-2">{node?.emoji}</span> {node?.name}
          </h1>
          <p className="pl-11 text-muted-foreground max-w-lg">
            {node?.description}
          </p>
        </div>
        <EditNodeDialog node={node} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {notes.map((note) => (
          <div key={note.id} className="p-4 border rounded-md bg-card">
            <h2 className="font-heading text-lg mb-2">{note.title}</h2>
            <p className="text-muted-foreground">{note.content}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
