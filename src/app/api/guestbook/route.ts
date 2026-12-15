import { NextResponse } from "next/server";
import crypto from "crypto";
import { canUploadContent, hashPassword, verifyPassword } from "@/lib/auth";
import { getCurrentUser, readDb, updateDb } from "@/lib/db";

export async function GET() {
  const [user, db] = await Promise.all([getCurrentUser(), readDb()]);
  const isStaff = canUploadContent(user);

  const entries = db.guestbook
    .filter((entry) => isStaff || entry.isApproved || (user && entry.authorId === user.id))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((entry) => {
      const canSeeSecret =
        !entry.isSecret || isStaff || (user && entry.authorId === user.id);
      return {
        id: entry.id,
        authorId: entry.authorId,
        authorName: entry.authorName,
        content: canSeeSecret ? entry.content : "비밀글입니다. 비밀번호를 입력하거나 관리자 로그인 후 확인해 주세요.",
        isSecret: entry.isSecret,
        locked: !canSeeSecret,
        isApproved: entry.isApproved,
        replyContent: canSeeSecret ? entry.replyContent : undefined,
        replyAuthor: canSeeSecret ? entry.replyAuthor : undefined,
        repliedAt: canSeeSecret ? entry.repliedAt : undefined,
        createdAt: entry.createdAt,
        hasPassword: Boolean(entry.passwordHash),
      };
    });

  return NextResponse.json({ entries, isStaff });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = (await request.json()) as {
      authorName?: string;
      password?: string;
      content?: string;
      isSecret?: boolean;
      honeypot?: string;
    };

    // Simple anti-bot honeypot
    if (body.honeypot && body.honeypot.trim().length > 0) {
      return NextResponse.json({ error: "스팸 요청이 차단되었습니다." }, { status: 400 });
    }

    const authorName = user ? user.fullName : (body.authorName || "").trim();
    const content = (body.content || "").trim();
    const password = (body.password || "").trim();
    const isSecret = Boolean(body.isSecret);

    if (!authorName || !content) {
      return NextResponse.json(
        { error: "작성자 이름과 내용을 입력해 주세요." },
        { status: 400 }
      );
    }

    if (!user && password.length < 4) {
      return NextResponse.json(
        { error: "비회원 작성 시 수정·삭제 및 비밀글 확인용 4자리 이상 비밀번호를 입력해 주세요." },
        { status: 400 }
      );
    }

    const created = await updateDb((db) => {
      const entry = {
        id: `gb-${crypto.randomUUID().slice(0, 8)}`,
        authorId: user?.id,
        authorName,
        passwordHash: !user && password ? hashPassword(password) : undefined,
        content,
        isSecret,
        isApproved: canUploadContent(user) ? true : !db.settings.guestbookRequireApproval,
        createdAt: new Date().toISOString(),
      };
      db.guestbook.unshift(entry);
      return entry;
    });

    return NextResponse.json({ ok: true, id: created.id, isApproved: created.isApproved }, { status: 201 });
  } catch (err) {
    console.error("Guestbook POST error:", err);
    return NextResponse.json({ error: "방명록 저장에 실패했습니다." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  const isStaff = canUploadContent(user);
  const body = (await request.json()) as {
    id: string;
    action: "unlock" | "reply" | "toggle_approve";
    password?: string;
    replyContent?: string;
  };

  if (body.action === "unlock") {
    const db = await readDb();
    const entry = db.guestbook.find((g) => g.id === body.id);
    if (!entry) {
      return NextResponse.json({ error: "글을 찾을 수 없습니다." }, { status: 404 });
    }
    const ok =
      isStaff ||
      (user && entry.authorId === user.id) ||
      (entry.passwordHash && body.password && verifyPassword(body.password, entry.passwordHash));
    if (!ok) {
      return NextResponse.json({ error: "비밀번호가 일치하지 않습니다." }, { status: 403 });
    }
    return NextResponse.json({
      ok: true,
      content: entry.content,
      replyContent: entry.replyContent,
      replyAuthor: entry.replyAuthor,
      repliedAt: entry.repliedAt,
    });
  }

  if (!isStaff || !user) {
    return NextResponse.json({ error: "관리자·교사 권한이 필요합니다." }, { status: 403 });
  }

  const updated = await updateDb((db) => {
    const entry = db.guestbook.find((g) => g.id === body.id);
    if (!entry) return null;
    if (body.action === "reply") {
      entry.replyContent = (body.replyContent || "").trim();
      entry.replyAuthor = user.fullName;
      entry.repliedAt = new Date().toISOString();
    } else if (body.action === "toggle_approve") {
      entry.isApproved = !entry.isApproved;
    }
    return entry;
  });

  if (!updated) {
    return NextResponse.json({ error: "글을 찾을 수 없습니다." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  const isStaff = canUploadContent(user);
  const body = (await request.json()) as { id: string; password?: string };

  const result = await updateDb((db) => {
    const entry = db.guestbook.find((g) => g.id === body.id);
    if (!entry) return "NOT_FOUND" as const;
    const canDelete =
      isStaff ||
      (user && entry.authorId === user.id) ||
      (entry.passwordHash && body.password && verifyPassword(body.password, entry.passwordHash));
    if (!canDelete) return "FORBIDDEN" as const;
    db.guestbook = db.guestbook.filter((g) => g.id !== body.id);
    return "OK" as const;
  });

  if (result === "NOT_FOUND") {
    return NextResponse.json({ error: "글을 찾을 수 없습니다." }, { status: 404 });
  }
  if (result === "FORBIDDEN") {
    return NextResponse.json({ error: "비밀번호가 일치하지 않거나 삭제 권한이 없습니다." }, { status: 403 });
  }
  return NextResponse.json({ ok: true });
}
