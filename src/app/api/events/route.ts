import { NextResponse } from "next/server";
import crypto from "crypto";
import { canUploadContent } from "@/lib/auth";
import { getCurrentUser, readDb, updateDb } from "@/lib/db";
import type { EventCategory } from "@/lib/types";

export async function GET() {
  const db = await readDb();
  const events = [...db.events].sort((a, b) => a.startDate.localeCompare(b.startDate));
  return NextResponse.json({ events });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!canUploadContent(user)) {
    return NextResponse.json({ error: "교직원 권한이 필요합니다." }, { status: 403 });
  }

  const body = (await request.json()) as {
    title: string;
    startDate: string;
    endDate?: string;
    category: EventCategory;
    description?: string;
  };

  if (!body.title?.trim() || !body.startDate) {
    return NextResponse.json(
      { error: "행사 제목과 시작 날짜를 입력해 주세요." },
      { status: 400 }
    );
  }

  const created = await updateDb((db) => {
    const evt = {
      id: `evt-${crypto.randomUUID().slice(0, 8)}`,
      title: body.title.trim(),
      startDate: body.startDate,
      endDate: body.endDate || body.startDate,
      category: body.category || "행사",
      description: (body.description || "").trim(),
    };
    db.events.push(evt);
    return evt;
  });

  return NextResponse.json({ ok: true, event: created }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!canUploadContent(user)) {
    return NextResponse.json({ error: "교직원 권한이 필요합니다." }, { status: 403 });
  }
  const { id } = (await request.json()) as { id: string };
  await updateDb((db) => {
    db.events = db.events.filter((e) => e.id !== id);
  });
  return NextResponse.json({ ok: true });
}
