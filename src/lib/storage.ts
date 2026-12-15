import fs from "fs/promises";
import os from "os";
import path from "path";
import crypto from "crypto";
import type { AssetType } from "./types";

const RUNTIME_ROOT = process.env.VERCEL
  ? path.join(os.tmpdir(), "keuneun-namu-daycare")
  : process.cwd();
const UPLOADS_ROOT = path.join(RUNTIME_ROOT, "uploads");

const ALLOWED_EXTENSIONS: Record<
  "image" | "video" | "file",
  { exts: string[]; maxBytes: number }
> = {
  image: {
    exts: [".jpg", ".jpeg", ".png", ".webp", ".gif"],
    maxBytes: 15 * 1024 * 1024, // 15MB
  },
  video: {
    exts: [".mp4", ".mov", ".webm", ".m4v"],
    maxBytes: 200 * 1024 * 1024, // 200MB local cap
  },
  file: {
    exts: [
      ".hwp",
      ".hwpx",
      ".pdf",
      ".doc",
      ".docx",
      ".xls",
      ".xlsx",
      ".ppt",
      ".pptx",
      ".zip",
      ".txt",
      ".jpg",
      ".jpeg",
      ".png",
      ".webp",
    ],
    maxBytes: 25 * 1024 * 1024, // 25MB
  },
};

export function getUploadsRoot(): string {
  return UPLOADS_ROOT;
}

export function resolveSafeUploadPath(scope: "public" | "private", filename: string): string | null {
  const safeName = path.basename(filename);
  if (!safeName || safeName !== filename || safeName.includes("..")) return null;
  const fullPath = path.join(UPLOADS_ROOT, scope, safeName);
  const expectedDir = path.join(UPLOADS_ROOT, scope);
  if (!fullPath.startsWith(expectedDir)) return null;
  return fullPath;
}

export function guessMimeType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const map: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".mp4": "video/mp4",
    ".mov": "video/quicktime",
    ".webm": "video/webm",
    ".m4v": "video/mp4",
    ".pdf": "application/pdf",
    ".hwp": "application/x-hwp",
    ".hwpx": "application/hwp+zip",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".xls": "application/vnd.ms-excel",
    ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".ppt": "application/vnd.ms-powerpoint",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".zip": "application/zip",
    ".txt": "text/plain; charset=utf-8",
  };
  return map[ext] || "application/octet-stream";
}

export async function saveUploadedFile(params: {
  file: File;
  category: "image" | "video" | "file";
  isPrivate: boolean;
}): Promise<{
  id: string;
  assetType: AssetType;
  url: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  isPrivate: boolean;
}> {
  const { file, category, isPrivate } = params;
  const originalName = file.name || "unnamed";
  const ext = path.extname(originalName).toLowerCase();
  const rule = ALLOWED_EXTENSIONS[category];

  if (!rule.exts.includes(ext)) {
    throw new Error(
      `허용되지 않는 파일 형식입니다 (${ext || "확장자 없음"}). 허용: ${rule.exts.join(", ")}`
    );
  }

  if (file.size > rule.maxBytes) {
    const mb = Math.round(rule.maxBytes / (1024 * 1024));
    throw new Error(`파일 크기는 최대 ${mb}MB까지 업로드할 수 있습니다.`);
  }

  const scope = isPrivate ? "private" : "public";
  const dir = path.join(UPLOADS_ROOT, scope);
  await fs.mkdir(dir, { recursive: true });

  const id = crypto.randomUUID();
  const storedName = `${Date.now()}-${id.slice(0, 8)}${ext}`;
  const fullPath = path.join(dir, storedName);

  const arrayBuffer = await file.arrayBuffer();
  await fs.writeFile(fullPath, Buffer.from(arrayBuffer));

  const assetType: AssetType =
    category === "image" ? "image" : category === "video" ? "video_file" : "file";

  return {
    id,
    assetType,
    url: `/api/media/${scope}/${storedName}`,
    originalName,
    mimeType: file.type || guessMimeType(originalName),
    fileSize: file.size,
    isPrivate,
  };
}

export function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/shorts/")) {
        return parsed.pathname.split("/")[2] || null;
      }
      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.pathname.split("/")[2] || null;
      }
      return parsed.searchParams.get("v");
    }
    return null;
  } catch {
    return null;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
