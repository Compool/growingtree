import fs from "fs";
import fsp from "fs/promises";
import { NextResponse } from "next/server";
import { canViewPrivateMedia } from "@/lib/auth";
import { getCurrentUser, updateDb } from "@/lib/db";
import { guessMimeType, resolveSafeUploadPath } from "@/lib/storage";

export async function GET(
  request: Request,
  context: { params: Promise<{ scope: string; filename: string }> }
) {
  const { scope, filename } = await context.params;
  if (scope !== "public" && scope !== "private") {
    return NextResponse.json({ error: "잘못된 경로입니다." }, { status: 400 });
  }

  if (scope === "private") {
    const user = await getCurrentUser();
    if (!canViewPrivateMedia(user)) {
      return NextResponse.json(
        { error: "승인된 학부모·교직원만 열람할 수 있는 비공개 미디어입니다." },
        { status: 403 }
      );
    }
  }

  const fullPath = resolveSafeUploadPath(scope, filename);
  if (!fullPath) {
    return NextResponse.json({ error: "유효하지 않은 파일명입니다." }, { status: 400 });
  }

  let stat: fs.Stats;
  try {
    stat = await fsp.stat(fullPath);
  } catch {
    return NextResponse.json({ error: "파일을 찾을 수 없습니다." }, { status: 404 });
  }

  const url = new URL(request.url);
  const isDownload = url.searchParams.get("download") === "1";
  const displayName = url.searchParams.get("name") || filename;
  const postId = url.searchParams.get("postId");
  const assetId = url.searchParams.get("assetId");

  if (isDownload && postId && assetId) {
    await updateDb((db) => {
      const post = db.posts.find((p) => p.id === postId);
      const asset = post?.media.find((m) => m.id === assetId);
      if (asset) asset.downloadCount += 1;
    }).catch(() => undefined);
  }

  const contentType = guessMimeType(displayName || filename);
  const headers = new Headers();
  headers.set("Content-Type", contentType);
  headers.set("Accept-Ranges", "bytes");
  headers.set(
    "Cache-Control",
    scope === "private" ? "private, max-age=600" : "public, max-age=3600"
  );

  if (isDownload) {
    const encodedName = encodeURIComponent(displayName);
    headers.set(
      "Content-Disposition",
      `attachment; filename="download"; filename*=UTF-8''${encodedName}`
    );
  }

  // Support HTTP Range requests for smooth MP4/MOV video scrubbing
  const range = request.headers.get("range");
  if (range && !isDownload) {
    const match = range.match(/bytes=(\d*)-(\d*)/);
    if (match) {
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(parseInt(match[2], 10), stat.size - 1) : stat.size - 1;
      if (start <= end && start < stat.size) {
        const chunkSize = end - start + 1;
        const fileHandle = await fsp.open(fullPath, "r");
        try {
          const buffer = Buffer.alloc(chunkSize);
          await fileHandle.read(buffer, 0, chunkSize, start);
          headers.set("Content-Range", `bytes ${start}-${end}/${stat.size}`);
          headers.set("Content-Length", String(chunkSize));
          return new NextResponse(buffer, { status: 206, headers });
        } finally {
          await fileHandle.close();
        }
      }
    }
  }

  const data = await fsp.readFile(fullPath);
  headers.set("Content-Length", String(stat.size));
  return new NextResponse(data, { status: 200, headers });
}
