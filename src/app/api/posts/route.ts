import { NextResponse } from "next/server";
import crypto from "crypto";
import { canUploadContent, canViewPrivateMedia } from "@/lib/auth";
import { getCurrentUser, readDb, updateDb } from "@/lib/db";
import { extractYouTubeId } from "@/lib/storage";
import type { BoardType, MediaAsset, Visibility } from "@/lib/types";

export async function GET(request: Request) {
  const [user, db] = await Promise.all([getCurrentUser(), readDb()]);
  const url = new URL(request.url);
  const boardType = url.searchParams.get("boardType") as BoardType | null;
  const classId = url.searchParams.get("classId");
  const category = url.searchParams.get("category");
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();

  const canSeePrivate = canViewPrivateMedia(user);

  let posts = [...db.posts];
  if (boardType) posts = posts.filter((p) => p.boardType === boardType);
  if (classId && classId !== "all") posts = posts.filter((p) => p.classId === classId);
  if (category && category !== "전체") posts = posts.filter((p) => p.category === category);
  if (q) {
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q)
    );
  }

  // Sort pinned first, then newest
  posts.sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return b.createdAt.localeCompare(a.createdAt);
  });

  // Protect private media/posts at API layer (RBAC enforcement)
  const sanitized = posts.map((post) => {
    const isRestricted = post.visibility !== "public" && !canSeePrivate;
    if (!isRestricted) return { ...post, locked: false };
    return {
      ...post,
      locked: true,
      content: "영유아 초상권 및 개인정보 보호를 위해 승인된 학부모·교직원만 열람할 수 있습니다.",
      media: post.media.map((m) => ({
        ...m,
        url: "",
        thumbnailUrl: "",
        externalUrl: "",
      })),
      comments: [],
    };
  });

  return NextResponse.json({
    posts: sanitized,
    canSeePrivate,
    canUpload: canUploadContent(user),
  });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!canUploadContent(user) || !user) {
      return NextResponse.json(
        { error: "게시글 등록은 승인된 원장·교사 계정만 가능합니다." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      boardType: BoardType;
      visibility?: Visibility;
      classId?: string;
      category?: string;
      title: string;
      content: string;
      isPinned?: boolean;
      media?: MediaAsset[];
      youtubeUrl?: string;
    };

    const title = (body.title || "").trim();
    const content = (body.content || "").trim();
    if (!title || !content) {
      return NextResponse.json(
        { error: "제목과 내용을 모두 입력해 주세요." },
        { status: 400 }
      );
    }

    const mediaList: MediaAsset[] = Array.isArray(body.media) ? [...body.media] : [];

    // Support YouTube embed for video board
    if (body.boardType === "video" && body.youtubeUrl && body.youtubeUrl.trim()) {
      const ytId = extractYouTubeId(body.youtubeUrl);
      if (!ytId) {
        return NextResponse.json(
          { error: "유효한 YouTube 영상 주소(URL)를 입력해 주세요." },
          { status: 400 }
        );
      }
      mediaList.unshift({
        id: `med-${crypto.randomUUID().slice(0, 8)}`,
        assetType: "video_embed",
        url: `https://www.youtube.com/embed/${ytId}`,
        externalUrl: body.youtubeUrl.trim(),
        thumbnailUrl: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
        originalName: "YouTube 연동 영상",
        mimeType: "text/html",
        fileSize: 0,
        isPrivate: false,
        sortOrder: 0,
        downloadCount: 0,
      });
    }

    const defaultVisibility: Visibility =
      body.boardType === "photo" || body.boardType === "video"
        ? "parents_only"
        : "public";

    const now = new Date().toISOString();
    const newPost = await updateDb((db) => {
      const created = {
        id: `post-${crypto.randomUUID().slice(0, 8)}`,
        boardType: body.boardType,
        visibility: body.visibility || defaultVisibility,
        classId: body.classId || undefined,
        category: body.category || undefined,
        title,
        content,
        isPinned: Boolean(body.isPinned),
        viewCount: 0,
        likes: [],
        authorId: user.id,
        authorName: user.fullName,
        media: mediaList,
        comments: [],
        createdAt: now,
        updatedAt: now,
      };
      db.posts.unshift(created);
      return created;
    });

    return NextResponse.json({ ok: true, post: newPost }, { status: 201 });
  } catch (err) {
    console.error("Create post error:", err);
    return NextResponse.json(
      { error: "게시글 저장 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
