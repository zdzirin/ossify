import { NextResponse } from "next/server";
import { queryOne } from "@/lib/db";

export const dynamic = "force-dynamic";

type Ping = { ok: 1; now: Date };

export async function GET() {
  try {
    const row = await queryOne<Ping & import("mysql2").RowDataPacket>(
      "SELECT 1 AS ok, NOW() AS now",
    );
    return NextResponse.json({ status: "ok", db: row });
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown error";
    return NextResponse.json(
      { status: "error", error: message },
      { status: 500 },
    );
  }
}
