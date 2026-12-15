import { NextResponse } from "next/server";
import { isAdmin, toPublicUser } from "@/lib/auth";
import { getCurrentUser, readDb, updateDb } from "@/lib/db";
import type { ApprovalStatus, Role } from "@/lib/types";

export async function GET() {
  const user = await getCurrentUser();
  if (!isAdmin(user)) {
    return NextResponse.json({ error: "원장(최고관리자) 권한이 필요합니다." }, { status: 403 });
  }
  const db = await readDb();
  return NextResponse.json({
    users: db.users.map(toPublicUser).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    classes: db.classes,
  });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!isAdmin(user)) {
    return NextResponse.json({ error: "원장(최고관리자) 권한이 필요합니다." }, { status: 403 });
  }

  const body = (await request.json()) as {
    userId: string;
    approvalStatus?: ApprovalStatus;
    role?: Role;
    classId?: string;
  };

  const updated = await updateDb((db) => {
    const target = db.users.find((u) => u.id === body.userId);
    if (!target) return null;
    if (body.approvalStatus) target.approvalStatus = body.approvalStatus;
    if (body.role) target.role = body.role;
    if (typeof body.classId === "string") target.classId = body.classId || undefined;
    return toPublicUser(target);
  });

  if (!updated) {
    return NextResponse.json({ error: "회원을 찾을 수 없습니다." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, user: updated });
}
