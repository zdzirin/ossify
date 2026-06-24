"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./ui/sidebar";

import { cn } from "@/lib/utils";
import { useUser } from "@/lib/stores/session";
import { useInbox, useNotes, useNotesStore } from "@/lib/stores/notes";
import { useNodes, useNodesStore } from "@/lib/stores/nodes";

import { SignOutButton } from "@/components/auth/SignOutButton";
import { BookmarkCheck, FileExclamationPoint } from "lucide-react";
import Link from "next/link";

function OssifySidebar({}) {
  const user = useUser();
  const notes = useNotes();
  const inbox = useInbox();
  const nodes = useNodes();
  const loadingNotes = useNotesStore((state) => state.loading);
  const loadingNodes = useNodesStore((state) => state.loading);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-inset h-16"></SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Inbox</SidebarGroupLabel>
          {loadingNotes && inbox.length === 0 ? (
            <SidebarMenuItem>
              <span className="px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                Loading…
              </span>
            </SidebarMenuItem>
          ) : inbox.length === 0 ? (
            <SidebarMenuItem>
              <div
                className={cn(
                  "px-2 py-3 border-2 border-dashed rounded-md text-muted-foreground flex flex-col items-center gap-1",
                  "group-data-[collapsible=icon]:border-none group-data-[collapsible=icon]:p-0",
                )}
              >
                <BookmarkCheck />
                <span className="px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                  Inbox Clear!
                </span>
              </div>
            </SidebarMenuItem>
          ) : (
            inbox.map((note) => (
              <SidebarMenuItem key={note.id}>
                <Link href={`/${note.nodeId}`}>
                  <SidebarMenuButton className="truncate">
                    {note.title || note.content?.slice(0, 40) || "Untitled"}
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))
          )}
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Nodes</SidebarGroupLabel>
          <SidebarMenu>
            {loadingNodes && nodes.length === 0 ? (
              <SidebarMenuItem>
                <span className="px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                  Loading…
                </span>
              </SidebarMenuItem>
            ) : nodes.length === 0 ? (
              <SidebarMenuItem>
                <div
                  className={cn(
                    "px-2 py-3 border-2 border-dashed rounded-md text-muted-foreground flex flex-col items-center gap-1",
                    "group-data-[collapsible=icon]:border-none group-data-[collapsible=icon]:p-0",
                  )}
                >
                  <FileExclamationPoint />
                  <span className="px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                    No nodes yet
                  </span>
                </div>
              </SidebarMenuItem>
            ) : (
              nodes.map((node) => (
                <SidebarMenuItem key={node.id}>
                  <Link href={`/${node.id}`}>
                    <SidebarMenuButton className="truncate">
                      {node.emoji} {node.name}
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))
            )}
          </SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Recent</SidebarGroupLabel>
          <SidebarMenu>
            {loadingNotes && notes.length === 0 ? (
              <SidebarMenuItem>
                <span className="px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                  Loading…
                </span>
              </SidebarMenuItem>
            ) : notes.length === 0 ? null : (
              notes.map((note) => (
                <SidebarMenuItem key={note.id}>
                  <SidebarMenuButton className="truncate">
                    {note.title || note.content?.slice(0, 40) || "Untitled"}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 flex flex-col gap-1">
        <p className="font-semibold">{user?.name}</p>
        <p className="text-sm text-muted-foreground truncate max-w-full">
          {user?.email}
        </p>
        <SignOutButton />
      </SidebarFooter>
    </Sidebar>
  );
}

export { OssifySidebar };
