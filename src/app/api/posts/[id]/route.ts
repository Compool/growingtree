import { NextResponse } from "next/server";
import crypto from "crypto";
import { canUploadContent, canViewPrivateMedia, isAdmin } from "@/lib/auth";
import { getCurrentUser, updateDb } from "@/lib/db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  const canSeePrivate = canViewPrivateMedia(user);

  const post = await updateDb((db) => {
    const found = db.posts.find((p) => p.id === id);
    if (!found) return null;
    if (found.visibility !== "public" && !canSeePrivate) {
      return "FORBIDDEN" as const;
    }
    found.viewCount += 1;
    return found;
  });

  if (post === null) {
    return NextResponse.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
  }
  if (post === "FORBIDDEN") {
    return NextResponse.json(
      { error: "승인된 학부모·교직원만 열람할 수 있습니다." },
      { status: 403 }
    );
  }
  return NextResponse.json({ post });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const body = (await request.json()) as {
    action: "like" | "comment" | "delete_comment" | "toggle_pin";
    content?: string;
    commentId?: string;
  };

  const result = await updateDb((db) => {
    const post = db.posts.find((p) => p.id === id);
    if (!post) return { error: "게시글을 찾을 수 없습니다.", status: 404 as const };

    if (post.visibility !== "public" && !canViewPrivateMedia(user)) {
      return { error: "권한이 없습니다.", status: 403 as const };
    }

    if (body.action === "like") {
      const idx = post.likes.indexOf(user.id);
      if (idx >= 0) post.likes.splice(idx, 1);
      else post.likes.push(user.id);
      return { post };
    }

    if (body.action === "comment") {
      const text = (body.content || "").trim();
      if (!text) return { error: "댓글 내용을 입력해 주세요.", status: 400 as const };
      post.comments.push({
        id: `cmt-${crypto.randomUUID().slice(0, 8)}`,
        authorId: user.id,
        authorName: user.fullName,
        authorRole: user.role,
        content: text,
        createdAt: new Date().toISOString(),
      });
      return { post };
    }

    if (body.action === "delete_comment") {
      const target = post.comments.find((c) => c.id === body.commentId);
      if (!target) return { error: "댓글을 찾을 수 없습니다.", status: 404 as const };
      if (target.authorId !== user.id && !canUploadContent(user)) {
        return { error: "삭제 권한이 없습니다.", status: 403 as const };
      }
      post.comments = post.comments.filter((c) => c.id !== body.commentId);
      return { post };
    }

    if (body.action === "toggle_pin") {
      if (!canUploadContent(user)) {
        return { error: "관리자 권한이 필요합니다.", status: 403 as const };
      }
      post.isPinned = !post.isPinned;
      return { post };
    }

    return { error: "지원하지 않는 작업입니다.", status: 400 as const };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ ok: true, post: result.post });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  if (!user || !canUploadContent(user)) {
    return NextResponse.json({ error: "삭제 권한이 없습니다." }, { status: 403 });
  }

  const deleted = await updateDb((db) => {
    const target = db.posts.find((p) => p.id === id);
    if (!target) return null;
    if (!isAdmin(user) && target.authorId !== user.id) return "FORBIDDEN" as const;
    db.posts = db.posts.filter((p) => p.id !== id);
    return true;
  });

  if (deleted === null) {
    return NextResponse.json({ error: "게시글을 찾을 수 없습니다." }, { status: 404 });
  }
  if (deleted === "FORBIDDEN") {
    return NextResponse.json(
      { error: "본인이 작성한 글이거나 원장 계정만 삭제할 수 있습니다." },
      { status: 403 }
    );
  }
  return NextResponse.json({ ok: true });
}
