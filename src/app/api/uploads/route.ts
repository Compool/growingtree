import { NextResponse } from "next/server";
import { canUploadContent } from "@/lib/auth";
import { getCurrentUser } from "@/lib/db";
import { saveUploadedFile } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!canUploadContent(user)) {
      return NextResponse.json(
        { error: "파일 업로드는 승인된 원장·교사 계정만 가능합니다." },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const categoryRaw = String(formData.get("category") || "file");
    const category =
      categoryRaw === "image" || categoryRaw === "video" ? categoryRaw : "file";
    const isPrivate = String(formData.get("isPrivate") || "false") === "true";

    const files = formData.getAll("files").filter((f): f is File => f instanceof File);
    const singleFile = formData.get("file");
    if (files.length === 0 && singleFile instanceof File) {
      files.push(singleFile);
    }

    if (files.length === 0) {
      return NextResponse.json(
        { error: "업로드할 파일을 선택해 주세요." },
        { status: 400 }
      );
    }

    if (files.length > 50) {
      return NextResponse.json(
        { error: "한 번에 최대 50개 파일까지 업로드할 수 있습니다." },
        { status: 400 }
      );
    }

    const saved = [];
    for (let i = 0; i < files.length; i++) {
      const result = await saveUploadedFile({
        file: files[i],
        category,
        isPrivate,
      });
      saved.push({
        ...result,
        thumbnailUrl: result.assetType === "image" ? result.url : undefined,
        sortOrder: i,
        downloadCount: 0,
      });
    }

    return NextResponse.json({ ok: true, files: saved }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "파일 업로드 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
