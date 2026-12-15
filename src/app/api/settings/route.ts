import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getCurrentUser, readDb, updateDb } from "@/lib/db";
import type { SiteSettings } from "@/lib/types";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({ settings: db.settings });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!isAdmin(user)) {
    return NextResponse.json({ error: "원장(최고관리자) 권한이 필요합니다." }, { status: 403 });
  }

  const body = (await request.json()) as Partial<SiteSettings>;
  const settings = await updateDb((db) => {
    db.settings = {
      ...db.settings,
      ...body,
    };
    return db.settings;
  });

  return NextResponse.json({ ok: true, settings });
}
