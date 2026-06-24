import { notFound, redirect } from "next/navigation";

import { SessionHydrator } from "@/components/auth/SessionHydrator";
import { UserDataLoader } from "@/components/UserDataLoader";
import { KeyboardShortcutsProvider } from "@/components/KeyboardShortcutsProvider";
import { OssifySidebar } from "@/components/OssifySidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { getCurrentUser } from "@/lib/auth/session";
import { getNode } from "@/lib/db/queries/nodes";
import { OssifyToolbar } from "@/components/OssifyToolbar";

export default async function NodeLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ nodeId: string }>;
}>) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }

  const { nodeId } = await params;
  const node = await getNode(nodeId);

  console.log(node);

  if (!node || node.userId !== user.id) {
    notFound();
  }

  return (
    <KeyboardShortcutsProvider>
      <SidebarProvider>
        <SessionHydrator user={user} />
        <UserDataLoader userId={user.id} />
        <OssifySidebar />
        <main className="flex min-h-full w-full flex-col">
          <OssifyToolbar />
          {children}
        </main>
      </SidebarProvider>
    </KeyboardShortcutsProvider>
  );
}
