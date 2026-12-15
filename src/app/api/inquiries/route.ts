import { NextResponse } from "next/server";
import crypto from "crypto";
import { canUploadContent } from "@/lib/auth";
import { getCurrentUser, readDb, updateDb } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!canUploadContent(user)) {
    return NextResponse.json({ error: "교직원 권한이 필요합니다." }, { status: 403 });
  }
  const db = await readDb();
  const inquiries = [...db.inquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ inquiries });
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    parentName: string;
    phone: string;
    childAge: string;
    desiredDate?: string;
    message: string;
  };

  if (!body.parentName?.trim() || !body.phone?.trim() || !body.message?.trim()) {
    return NextResponse.json(
      { error: "보호자 성함, 연락처, 상담 내용을 모두 입력해 주세요." },
      { status: 400 }
    );
  }

  const created = await updateDb((db) => {
    const inq = {
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      parentName: body.parentName.trim(),
      phone: body.phone.trim(),
      childAge: (body.childAge || "미지정").trim(),
      desiredDate: (body.desiredDate || "").trim(),
      message: body.message.trim(),
      status: "new" as const,
      createdAt: new Date().toISOString(),
    };
    db.inquiries.unshift(inq);
    return inq;
  });

  return NextResponse.json({ ok: true, inquiry: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!canUploadContent(user)) {
    return NextResponse.json({ error: "교직원 권한이 필요합니다." }, { status: 403 });
  }
  const body = (await request.json()) as {
    id: string;
    status?: "new" | "contacted" | "completed";
    adminNote?: string;
  };

  await updateDb((db) => {
    const target = db.inquiries.find((i) => i.id === body.id);
    if (!target) return;
    if (body.status) target.status = body.status;
    if (typeof body.adminNote === "string") target.adminNote = body.adminNote;
  });

  return NextResponse.json({ ok: true });
}
