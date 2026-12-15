"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Download,
  Eye,
  FileArchive,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { SubpageBanner } from "@/components/SubpageBanner";
import { useApp } from "@/components/AppProvider";
import type { MediaAsset, Post } from "@/lib/types";

const CATEGORIES = [
  "전체",
  "입학·행정서식",
  "보육계획안",
  "가정통신문",
  "운영위원회",
  "안전·영양",
];

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileBadge(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() || "";
  if (ext === "pdf") return { label: "PDF", cls: "bg-red-100 text-red-700" };
  if (ext === "hwp" || ext === "hwpx") return { label: ext.toUpperCase(), cls: "bg-sky-100 text-sky-700" };
  if (ext === "xls" || ext === "xlsx") return { label: "XLSX", cls: "bg-emerald-100 text-emerald-700" };
  if (ext === "zip") return { label: "ZIP", cls: "bg-amber-100 text-amber-800" };
  return { label: ext.toUpperCase() || "FILE", cls: "bg-sage text-forest-dark" };
}

export default function ResourcesPage() {
  const { user } = useApp();
  const [posts, setPosts] = useState<Post[]>([]);
  const [canUpload, setCanUpload] = useState(false);
  const [category, setCategory] = useState("전체");
  const [search, setSearch] = useState("");
  const [previewAsset, setPreviewAsset] = useState<{
    name: string;
    url: string;
    mimeType: string;
    text?: string;
  } | null>(null);

  // Upload state
  const [showUpload, setShowUpload] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [upCategory, setUpCategory] = useState("입학·행정서식");
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadResources = useCallback(async () => {
    const params = new URLSearchParams({ boardType: "resource" });
    if (category !== "전체") params.set("category", category);
    if (search.trim()) params.set("q", search.trim());
    const res = await fetch(`/api/posts?${params.toString()}`, { cache: "no-store" });
    const data = await res.json();
    setPosts(data.posts || []);
    setCanUpload(Boolean(data.canUpload));
  }, [category, search]);

  useEffect(() => {
    void loadResources();
  }, [loadResources, user]);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (files.length === 0) {
      setErrorMsg("첨부 파일을 1개 이상 선택해 주세요.");
      return;
    }
    setUploading(true);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("category", "file");
      formData.append("isPrivate", "false");
      files.slice(0, 5).forEach((f) => formData.append("files", f));

      const upRes = await fetch("/api/uploads", { method: "POST", body: formData });
      const upData = await upRes.json();
      if (!upRes.ok) throw new Error(upData.error || "파일 업로드에 실패했습니다.");

      const postRes = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boardType: "resource",
          visibility: "public",
          category: upCategory,
          title,
          content,
          media: upData.files as MediaAsset[],
        }),
      });
      const postData = await postRes.json();
      if (!postRes.ok) throw new Error(postData.error || "자료실 등록에 실패했습니다.");

      setTitle("");
      setContent("");
      setFiles([]);
      setShowUpload(false);
      await loadResources();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "오류가 발생했습니다.");
    } finally {
      setUploading(false);
    }
  };

  const openPreview = async (asset: MediaAsset) => {
    if (asset.mimeType.startsWith("text/") || asset.originalName.endsWith(".txt")) {
      const res = await fetch(asset.url);
      const text = await res.text();
      setPreviewAsset({ name: asset.originalName, url: asset.url, mimeType: asset.mimeType, text });
    } else {
      setPreviewAsset({ name: asset.originalName, url: asset.url, mimeType: asset.mimeType });
    }
  };

  const handleDelete = async (postId: string) => {
    if (!confirm("이 자료를 삭제하시겠습니까?")) return;
    await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    await loadResources();
  };

  return (
    <div>
      <SubpageBanner
        category="소통 & 자료실"
        title="크는나무 자료실"
        subtitle="입학원서, 투약의뢰서, 귀가동의서, 연간 보육계획안 등 필수 서식을 내려받으실 수 있습니다."
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Category Tabs & Search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
                  category === cat
                    ? "bg-forest text-white"
                    : "border border-forest/15 bg-white text-earth hover:bg-sage"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="서식·문서 검색..."
                className="rounded-xl border border-forest/20 bg-white py-2 pl-9 pr-3 text-xs"
              />
            </div>
            {canUpload && (
              <button
                onClick={() => setShowUpload(!showUpload)}
                className="btn-forest inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
              >
                <Plus className="h-4 w-4" /> 자료 올리기
              </button>
            )}
          </div>
        </div>

        {/* Upload Form */}
        {showUpload && canUpload && (
          <form onSubmit={handleUploadSubmit} className="card-storybook mt-6 space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-forest/10 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-forest-dark">자료실 파일 등록</h3>
                <p className="text-xs text-muted">
                  HWP, HWPX, PDF, DOCX, XLSX, PPTX, ZIP 지원 (최대 5개, 파일당 25MB)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowUpload(false)}
                className="rounded-full p-1 text-muted hover:bg-sage"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="자료 제목"
                required
                className="rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm sm:col-span-2"
              />
              <select
                value={upCategory}
                onChange={(e) => setUpCategory(e.target.value)}
                className="rounded-xl border border-forest/20 bg-cream px-3 py-2 text-xs font-bold"
              >
                {CATEGORIES.filter((c) => c !== "전체").map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="서식 사용 안내 또는 문서 설명을 입력해 주세요."
              rows={3}
              required
              className="w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm"
            />

            <div className="rounded-2xl border-2 border-dashed border-forest/25 bg-sage/40 p-5 text-center">
              <Upload className="mx-auto h-7 w-7 text-forest" />
              <div className="mt-2">
                <input
                  type="file"
                  multiple
                  accept=".hwp,.hwpx,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.jpg,.png"
                  onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
                  className="text-xs"
                />
              </div>
              <p className="mt-2 text-[11px] text-muted">
                모바일 학부모 편의를 위해 HWP 파일 등록 시 PDF 병행 업로드를 권장합니다.
              </p>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-red-50 px-4 py-2 text-xs font-bold text-red-600">
                {errorMsg}
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowUpload(false)}
                className="rounded-xl border border-forest/20 px-4 py-2 text-xs font-bold text-muted"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="btn-forest rounded-xl px-5 py-2 text-xs font-bold disabled:opacity-50"
              >
                {uploading ? "업로드 중..." : "자료 등록"}
              </button>
            </div>
          </form>
        )}

        {/* Resource Cards */}
        <div className="mt-6 space-y-4">
          {posts.length === 0 ? (
            <div className="card-storybook p-12 text-center text-sm text-muted">
              <FolderOpen className="mx-auto h-10 w-10 text-forest/30" />
              <p className="mt-2">등록된 자료가 없습니다.</p>
            </div>
          ) : (
            posts.map((post) => (
              <div key={post.id} className="card-storybook p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="rounded-full bg-sage px-3 py-0.5 font-bold text-forest-dark">
                        {post.category || "자료"}
                      </span>
                      <span className="text-muted">
                        {post.authorName} · {post.createdAt.slice(0, 10)}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-extrabold text-forest-dark">
                      {post.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted">{post.content}</p>
                  </div>
                  {canUpload && (
                    <button
                      onClick={() => handleDelete(post.id)}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                      aria-label="자료 삭제"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {post.media.length > 0 && (
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {post.media.map((file) => {
                      const badge = fileBadge(file.originalName);
                      const canPreview =
                        file.mimeType.includes("pdf") ||
                        file.mimeType.startsWith("image/") ||
                        file.mimeType.startsWith("text/") ||
                        file.originalName.endsWith(".txt");

                      return (
                        <div
                          key={file.id}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-forest/12 bg-cream px-4 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-extrabold ${badge.cls}`}>
                              {badge.label}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-sm font-bold text-earth">
                                {file.originalName}
                              </div>
                              <div className="text-[11px] text-muted">
                                {formatBytes(file.fileSize)} · 다운로드 {file.downloadCount}회
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            {canPreview && (
                              <button
                                onClick={() => openPreview(file)}
                                className="inline-flex items-center gap-1 rounded-lg border border-forest/20 bg-white px-2.5 py-1.5 text-xs font-bold text-forest-dark hover:bg-sage"
                              >
                                <Eye className="h-3.5 w-3.5" /> 미리보기
                              </button>
                            )}
                            <a
                              href={`${file.url}?download=1&name=${encodeURIComponent(file.originalName)}&postId=${post.id}&assetId=${file.id}`}
                              onClick={() => setTimeout(() => void loadResources(), 600)}
                              className="btn-forest inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold"
                            >
                              <Download className="h-3.5 w-3.5" /> 받기
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Preview Modal */}
      {previewAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          onClick={() => setPreviewAsset(null)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-forest/10 px-6 py-4">
              <div className="flex items-center gap-2 text-sm font-extrabold text-forest-dark">
                {previewAsset.mimeType.includes("spreadsheet") ? (
                  <FileSpreadsheet className="h-4 w-4 text-forest" />
                ) : previewAsset.mimeType.includes("zip") ? (
                  <FileArchive className="h-4 w-4 text-forest" />
                ) : (
                  <FileText className="h-4 w-4 text-forest" />
                )}
                <span className="truncate">{previewAsset.name}</span>
              </div>
              <button
                onClick={() => setPreviewAsset(null)}
                className="rounded-full p-1 text-muted hover:bg-sage"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6">
              {previewAsset.text !== undefined ? (
                <pre className="whitespace-pre-wrap rounded-2xl bg-cream p-5 font-sans text-sm leading-relaxed text-earth">
                  {previewAsset.text}
                </pre>
              ) : previewAsset.mimeType.startsWith("image/") ? (
                <img
                  src={previewAsset.url}
                  alt={previewAsset.name}
                  className="mx-auto max-h-[65vh] rounded-xl object-contain"
                />
              ) : (
                <iframe
                  src={previewAsset.url}
                  title={previewAsset.name}
                  className="h-[65vh] w-full rounded-xl border border-forest/10"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
