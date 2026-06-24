import { SidebarTrigger } from "./ui/sidebar";
import { NewNodeDialog } from "./NewNodeDialog";
import { NewNoteDialog } from "./NewNoteDialog";

export function OssifyToolbar() {
  return (
    <div className="flex h-16 w-full items-center gap-4 border-b bg-sidebar px-4 md:px-6 justify-between">
      <SidebarTrigger />
      <div className="flex items-center gap-2">
        <NewNodeDialog />
        <NewNoteDialog />
      </div>
    </div>
  );
}
