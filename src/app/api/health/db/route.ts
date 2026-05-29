import { sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

type Ping = { ok: number; now: string };

export async function GET() {
  try {
    const row = db.get<Ping>(sql`SELECT 1 AS ok, datetime('now') AS now`);
    return NextResponse.json({ status: "ok", db: row });
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    return NextResponse.json(
      { status: "error", error: message },
      { status: 500 },
    );
  }
}
