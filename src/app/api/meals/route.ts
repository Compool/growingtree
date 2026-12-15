import { NextResponse } from "next/server";
import crypto from "crypto";
import { canUploadContent } from "@/lib/auth";
import { getCurrentUser, readDb, updateDb } from "@/lib/db";

export async function GET() {
  const db = await readDb();
  const meals = [...db.mealPlans].sort((a, b) => a.mealDate.localeCompare(b.mealDate));
  return NextResponse.json({ meals });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!canUploadContent(user)) {
    return NextResponse.json({ error: "교직원 권한이 필요합니다." }, { status: 403 });
  }

  const body = (await request.json()) as {
    mealDate: string;
    morningSnack: string;
    lunchMenu: string;
    afternoonSnack: string;
    allergyNote?: string;
    photoUrl?: string;
  };

  if (!body.mealDate || !body.lunchMenu) {
    return NextResponse.json(
      { error: "날짜와 점심 식단을 입력해 주세요." },
      { status: 400 }
    );
  }

  const saved = await updateDb((db) => {
    const existing = db.mealPlans.find((m) => m.mealDate === body.mealDate);
    if (existing) {
      existing.morningSnack = body.morningSnack || existing.morningSnack;
      existing.lunchMenu = body.lunchMenu;
      existing.afternoonSnack = body.afternoonSnack || existing.afternoonSnack;
      existing.allergyNote = body.allergyNote ?? existing.allergyNote;
      if (body.photoUrl) existing.photoUrl = body.photoUrl;
      return existing;
    }
    const created = {
      id: `meal-${crypto.randomUUID().slice(0, 8)}`,
      mealDate: body.mealDate,
      morningSnack: body.morningSnack || "",
      lunchMenu: body.lunchMenu,
      afternoonSnack: body.afternoonSnack || "",
      allergyNote: body.allergyNote || "",
      photoUrl: body.photoUrl || undefined,
    };
    db.mealPlans.push(created);
    return created;
  });

  return NextResponse.json({ ok: true, meal: saved }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!canUploadContent(user)) {
    return NextResponse.json({ error: "교직원 권한이 필요합니다." }, { status: 403 });
  }
  const { id } = (await request.json()) as { id: string };
  await updateDb((db) => {
    db.mealPlans = db.mealPlans.filter((m) => m.id !== id);
  });
  return NextResponse.json({ ok: true });
}
