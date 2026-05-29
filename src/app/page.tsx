"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 px-6 py-16">
      <div className="flex flex-col items-center gap-3 text-center">
        <h1 className="font-heading text-5xl tracking-tight">Ossify</h1>
        <p className="text-muted-foreground max-w-md">
          Next.js + Tailwind + shadcn/ui scaffold. Edit{" "}
          <code className="font-mono text-sm">src/app/page.tsx</code> to get
          started.
        </p>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-3">
        <Input placeholder="Type something..." />
        <div className="flex gap-2">
          <Button
            className="flex-1"
            onClick={() => toast.success("Hello from sonner!")}
          >
            Show toast
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => toast.error("Something went wrong.")}
          >
            Error toast
          </Button>
        </div>
      </div>

      <p className="font-mono text-xs text-muted-foreground">
        Signika · Secular One · Chivo Mono
      </p>
    </main>
  );
}
