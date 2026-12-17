import { NextResponse } from "next/server";
import crypto from "crypto";
import {
  clearSessionCookie,
  hashPassword,
  setSessionCookie,
  toPublicUser,
  verifyPassword,
} from "@/lib/auth";
import { getCurrentUser, readDb, updateDb } from "@/lib/db";

export async function GET() {
  const [user, db] = await Promise.all([getCurrentUser(), readDb()]);
  return NextResponse.json({
    user,
    classes: db.classes,
    settings: db.settings,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, string | boolean | undefined>;
    const action = String(body.action || "login");

    if (action === "logout") {
      await clearSessionCookie();
      return NextResponse.json({ ok: true, user: null });
    }

    if (action === "verify_admin_gate") {
      const password = String(body.password || "");
      const db = await readDb();
      const adminUser = db.users.find((u) => u.role === "admin");
      if (!adminUser || !verifyPassword(password, adminUser.passwordHash)) {
        return NextResponse.json(
          { error: "관리자 비밀번호가 올바르지 않습니다." },
          { status: 401 }
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (action === "login") {
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const db = await readDb();
      const user = db.users.find((u) => u.email.toLowerCase() === email);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return NextResponse.json(
          { error: "이메일 또는 비밀번호가 올바르지 않습니다." },
          { status: 401 }
        );
      }
      await setSessionCookie(user.id);
      return NextResponse.json({ ok: true, user: toPublicUser(user) });
    }

    if (action === "register") {
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const fullName = String(body.fullName || "").trim();
      const childName = String(body.childName || "").trim();
      const classId = String(body.classId || "").trim();
      const phone = String(body.phone || "").trim();
      const agreedPrivacy = Boolean(body.agreedPrivacy);

      if (!email || !password || !fullName || !childName) {
        return NextResponse.json(
          { error: "필수 항목(이메일, 비밀번호, 보호자 성함, 원아 이름)을 모두 입력해 주세요." },
          { status: 400 }
        );
      }
      if (password.length < 6) {
        return NextResponse.json(
          { error: "비밀번호는 6자 이상으로 설정해 주세요." },
          { status: 400 }
        );
      }
      if (!agreedPrivacy) {
        return NextResponse.json(
          { error: "개인정보 수집·이용 및 영유아 초상권 보호 규정에 동의해 주세요." },
          { status: 400 }
        );
      }

      const created = await updateDb((db) => {
        if (db.users.some((u) => u.email.toLowerCase() === email)) {
          return null;
        }
        const newUser = {
          id: `usr-${crypto.randomUUID().slice(0, 8)}`,
          email,
          passwordHash: hashPassword(password),
          role: "parent" as const,
          approvalStatus: "pending" as const,
          fullName,
          childName,
          classId: classId || db.classes[0]?.id,
          phone,
          createdAt: new Date().toISOString(),
        };
        db.users.push(newUser);
        return newUser;
      });

      if (!created) {
        return NextResponse.json(
          { error: "이미 가입된 이메일 주소입니다." },
          { status: 409 }
        );
      }

      await setSessionCookie(created.id);
      return NextResponse.json({ ok: true, user: toPublicUser(created) }, { status: 201 });
    }

    return NextResponse.json({ error: "지원하지 않는 요청입니다." }, { status: 400 });
  } catch (err) {
    console.error("Auth error:", err);
    return NextResponse.json(
      { error: "인증 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
