"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  ImagePlus,
  MessageCircle,
  Search,
  Send,
  Shield,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { SubpageBanner } from "@/components/SubpageBanner";
import { PrivateMediaGate } from "@/components/PrivateMediaGate";
import { useApp } from "@/components/AppProvider";
import { compressAndStripExif } from "@/lib/client-image";
import type { MediaAsset, Post } from "@/lib/types";

export default function AlbumsPage() {
  const { user, classes, loading: authLoading } = useApp();
  const [albums, setAlbums] = useState<Post[]>([]);
  const [canSeePrivate, setCanSeePrivate] = useState(false);
  const [canUpload, setCanUpload] = useState(false);
  const [loading, setLoading] = useState(true);

  const [selectedClass, setSelectedClass] = useState("all");
  const [search, setSearch] = useState("");
  const [activeAlbum, setActiveAlbum] = useState<Post | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [commentText, setCommentText] = useState("");

  // Uploader states
  const [showUploader, setShowUploader] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [classId, setClassId] = useState("");
  const [category, setCategory] = useState("교실활동");
  const [pendingFiles, setPendingFiles] = useState<{ file: File; preview: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadAlbums = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ boardType: "photo" });
    if (selectedClass !== "all") params.set("classId", selectedClass);
    if (search.trim()) params.set("q", search.trim());
    const res = await fetch(`/api/posts?${params.toString()}`, { cache: "no-store" });
    const data = await res.json();
    setAlbums(data.posts || []);
    setCanSeePrivate(Boolean(data.canSeePrivate));
    setCanUpload(Boolean(data.canUpload));
    setLoading(false);
  }, [selectedClass, search]);

  useEffect(() => {
    void loadAlbums();
  }, [loadAlbums, user]);

  useEffect(() => {
    if (!classId && classes.length > 0) setClassId(classes[0].id);
  }, [classes, classId]);

  const handleSelectFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const added = Array.from(fileList)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, 50 - pendingFiles.length)
      .map((file) => ({ file, preview: URL.createObjectURL(file) }));
    setPendingFiles((prev) => [...prev, ...added]);
  };

  const removePendingFile = (idx: number) => {
    setPendingFiles((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleUploadAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingFiles.length === 0) {
      setErrorMsg("사진을 1장 이상 선택해 주세요.");
      return;
    }

    setUploading(true);
    setErrorMsg("");

    try {
      setUploadProgress(
        `사진 ${pendingFiles.length}장 WebP 최적화 및 EXIF 위치정보 제거 중...`
      );
      const processedFiles: File[] = [];
      for (let i = 0; i < pendingFiles.length; i++) {
        const compressed = await compressAndStripExif(pendingFiles[i].file);
        processedFiles.push(compressed);
      }

      setUploadProgress("비공개 스토리지에 안전하게 업로드 중...");
      const formData = new FormData();
      formData.append("category", "image");
      formData.append("isPrivate", "true");
      processedFiles.forEach((f) => formData.append("files", f));

      const upRes = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });
      const upData = await upRes.json();
      if (!upRes.ok) {
        throw new Error(upData.error || "이미지 업로드에 실패했습니다.");
      }

      setUploadProgress("앨범 게시글 저장 중...");
      const postRes = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boardType: "photo",
          visibility: "parents_only",
          classId: classId || undefined,
          category,
          title,
          content,
          media: upData.files as MediaAsset[],
        }),
      });
      const postData = await postRes.json();
      if (!postRes.ok) {
        throw new Error(postData.error || "앨범 저장에 실패했습니다.");
      }

      pendingFiles.forEach((p) => URL.revokeObjectURL(p.preview));
      setPendingFiles([]);
      setTitle("");
      setContent("");
      setShowUploader(false);
      setUploadProgress("");
      await loadAlbums();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "업로드 오류가 발생했습니다.");
    } finally {
      setUploading(false);
    }
  };

  const handleToggleLike = async (postId: string) => {
    const res = await fetch(`/api/posts/${postId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "like" }),
    });
    if (res.ok) {
      const data = await res.json();
      setActiveAlbum(data.post);
      setAlbums((prev) => prev.map((a) => (a.id === postId ? data.post : a)));
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAlbum || !commentText.trim()) return;
    const res = await fetch(`/api/posts/${activeAlbum.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "comment", content: commentText }),
    });
    if (res.ok) {
      const data = await res.json();
      setActiveAlbum(data.post);
      setAlbums((prev) => prev.map((a) => (a.id === activeAlbum.id ? data.post : a)));
      setCommentText("");
    }
  };

  const handleDeleteAlbum = async (postId: string) => {
    if (!confirm("이 사진첩 앨범을 삭제하시겠습니까?")) return;
    const res = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    if (res.ok) {
      setActiveAlbum(null);
      await loadAlbums();
    }
  };

  const classNameById = (id?: string) =>
    classes.find((c) => c.id === id)?.name || "전체";

  return (
    <div>
      <SubpageBanner
        category="우리 아이들"
        title="크는나무 사진첩"
        subtitle="아이들의 반짝이는 하루와 소중한 성장 순간을 안전하게 기록합니다."
      />

      {!authLoading && !loading && !canSeePrivate ? (
        <PrivateMediaGate title="사진첩" />
      ) : (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setSelectedClass("all")}
                className={`rounded-full px-4 py-2 text-xs font-bold ${
                  selectedClass === "all"
                    ? "bg-forest text-white"
                    : "border border-forest/15 bg-white text-earth hover:bg-sage"
                }`}
              >
                전체 반
              </button>
              {classes.map((cls) => (
                <button
                  key={cls.id}
                  onClick={() => setSelectedClass(cls.id)}
                  className={`rounded-full px-4 py-2 text-xs font-bold ${
                    selectedClass === cls.id
                      ? "bg-forest text-white"
                      : "border border-forest/15 bg-white text-earth hover:bg-sage"
                  }`}
                >
                  {cls.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="앨범 검색..."
                  className="rounded-xl border border-forest/20 bg-white py-2 pl-9 pr-3 text-xs"
                />
              </div>
              {canUpload && (
                <button
                  onClick={() => setShowUploader(!showUploader)}
                  className="btn-forest inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
                >
                  <ImagePlus className="h-4 w-4" />
                  사진 올리기
                </button>
              )}
            </div>
          </div>

          {/* Multi-photo Uploader Panel */}
          {showUploader && canUpload && (
            <form onSubmit={handleUploadAlbum} className="card-storybook mt-6 space-y-4 p-6">
              <div className="flex items-center justify-between border-b border-forest/10 pb-3">
                <div>
                  <h3 className="text-lg font-extrabold text-forest-dark">
                    새 사진첩 앨범 올리기 (다중 업로드)
                  </h3>
                  <p className="text-xs text-muted">
                    최대 50장 일괄 선택 가능 · 업로드 전 자동 WebP 압축 및 EXIF GPS 위치정보 제거
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowUploader(false)}
                  className="rounded-full p-1 text-muted hover:bg-sage"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="앨범 제목 (예: [새싹반] 햇살 정원 나들이)"
                  required
                  className="rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm sm:col-span-2"
                />
                <div className="flex gap-2">
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="flex-1 rounded-xl border border-forest/20 bg-cream px-3 py-2 text-xs font-bold"
                  >
                    <option value="">전체 반</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="flex-1 rounded-xl border border-forest/20 bg-cream px-3 py-2 text-xs font-bold"
                  >
                    <option value="교실활동">교실활동</option>
                    <option value="자연놀이">자연놀이</option>
                    <option value="원내행사">원내행사</option>
                    <option value="생일잔치">생일잔치</option>
                  </select>
                </div>
              </div>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="아이들의 활동 이야기를 따뜻하게 적어주세요."
                rows={3}
                required
                className="w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm"
              />

              {/* Drag & Drop Zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleSelectFiles(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-forest/30 bg-sage/45 p-7 text-center transition hover:bg-sage/80"
              >
                <Upload className="h-8 w-8 text-forest" />
                <p className="mt-2 text-sm font-bold text-forest-dark">
                  사진을 이곳에 끌어다 놓거나 클릭하여 여러 장 선택하세요
                </p>
                <p className="mt-1 text-xs text-muted">
                  JPG, PNG, WebP 지원 · 스마트폰 갤러리 다중 선택 가능 (현재 {pendingFiles.length}/50장)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleSelectFiles(e.target.files)}
                  className="hidden"
                />
              </div>

              {pendingFiles.length > 0 && (
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                  {pendingFiles.map((item, idx) => (
                    <div
                      key={item.preview}
                      className="group relative aspect-square overflow-hidden rounded-xl border border-forest/15 bg-white"
                    >
                      <img
                        src={item.preview}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                      {idx === 0 && (
                        <span className="absolute left-1 top-1 rounded-md bg-forest px-1.5 py-0.5 text-[10px] font-bold text-white">
                          대표
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removePendingFile(idx)}
                        className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {uploadProgress && (
                <div className="rounded-xl bg-sage px-4 py-2.5 text-xs font-bold text-forest-dark">
                  {uploadProgress}
                </div>
              )}
              {errorMsg && (
                <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600">
                  {errorMsg}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUploader(false)}
                  className="rounded-xl border border-forest/20 px-4 py-2 text-xs font-bold text-muted"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="btn-forest rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-50"
                >
                  {uploading ? "업로드 중..." : `앨범 등록 (${pendingFiles.length}장)`}
                </button>
              </div>
            </form>
          )}

          {/* Privacy Note */}
          <div className="mt-5 flex items-center gap-2 rounded-2xl bg-sage/80 px-4 py-2.5 text-xs text-forest-dark">
            <Shield className="h-4 w-4 shrink-0 text-forest" />
            <span>
              사진은 비공개 스토리지에 보호되며 초상권 보호를 위해 외부 공유 및 무단 저장을 삼가 주세요.
            </span>
          </div>

          {/* Album Detail View OR Grid */}
          {activeAlbum ? (
            <div className="card-storybook mt-6 p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-forest/10 pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-full bg-sage px-3 py-0.5 font-bold text-forest-dark">
                      {classNameById(activeAlbum.classId)}
                    </span>
                    <span className="font-bold text-forest">
                      {activeAlbum.category || "활동사진"}
                    </span>
                    <span className="text-muted">
                      {activeAlbum.createdAt.slice(0, 10)} · {activeAlbum.authorName}
                    </span>
                  </div>
                  <h2 className="mt-2 text-2xl font-extrabold text-forest-dark">
                    {activeAlbum.title}
                  </h2>
                </div>
                <div className="flex gap-2">
                  {canUpload && (
                    <button
                      onClick={() => handleDeleteAlbum(activeAlbum.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> 삭제
                    </button>
                  )}
                  <button
                    onClick={() => setActiveAlbum(null)}
                    className="rounded-xl border border-forest/20 px-4 py-1.5 text-xs font-bold text-forest-dark hover:bg-sage"
                  >
                    목록으로
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-earth">
                {activeAlbum.content}
              </p>

              {/* Photo Gallery Grid (Click for Lightbox) */}
              <div
                className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3"
                onContextMenu={(e) => e.preventDefault()}
              >
                {activeAlbum.media.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setLightboxIdx(i)}
                    className="group relative aspect-4/3 overflow-hidden rounded-2xl border border-forest/10 bg-sage"
                  >
                    <img
                      src={img.url}
                      alt={img.originalName}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>

              {/* Like & Comments */}
              <div className="mt-6 border-t border-forest/10 pt-5">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleToggleLike(activeAlbum.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                      user && activeAlbum.likes.includes(user.id)
                        ? "bg-apricot text-white"
                        : "bg-sand text-earth hover:bg-apricot/20"
                    }`}
                  >
                    <Heart className="h-4 w-4" />
                    좋아요 {activeAlbum.likes.length}
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted">
                    <MessageCircle className="h-4 w-4" />
                    댓글 {activeAlbum.comments.length}
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {activeAlbum.comments.map((cmt) => (
                    <div key={cmt.id} className="rounded-2xl bg-cream p-3.5 text-sm">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold text-forest-dark">
                          {cmt.authorName}
                        </span>
                        <span className="text-muted">{cmt.createdAt.slice(0, 10)}</span>
                      </div>
                      <p className="mt-1 text-earth">{cmt.content}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddComment} className="mt-4 flex gap-2">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="따뜻한 응원 댓글을 남겨주세요..."
                    className="flex-1 rounded-xl border border-forest/20 bg-cream px-4 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="btn-forest inline-flex items-center gap-1 rounded-xl px-4 py-2.5 text-xs font-bold"
                  >
                    <Send className="h-3.5 w-3.5" /> 등록
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {albums.length === 0 ? (
                <div className="card-storybook col-span-full p-12 text-center text-sm text-muted">
                  등록된 사진첩 앨범이 없습니다.
                </div>
              ) : (
                albums.map((album) => {
                  const cover = album.media?.[0]?.thumbnailUrl || album.media?.[0]?.url;
                  return (
                    <button
                      key={album.id}
                      onClick={() => setActiveAlbum(album)}
                      className="card-storybook group overflow-hidden text-left transition hover:-translate-y-1"
                    >
                      <div className="relative aspect-4/3 overflow-hidden bg-sage">
                        {cover ? (
                          <img
                            src={cover}
                            alt={album.title}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-forest/40">
                            <Camera className="h-10 w-10" />
                          </div>
                        )}
                        <span className="absolute bottom-2.5 right-2.5 rounded-full bg-black/60 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          사진 {album.media.length}장
                        </span>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center justify-between text-xs text-muted">
                          <span className="font-bold text-forest">
                            {classNameById(album.classId)} · {album.category || "활동"}
                          </span>
                          <span>{album.createdAt.slice(0, 10)}</span>
                        </div>
                        <h3 className="mt-1.5 line-clamp-1 text-base font-extrabold text-forest-dark">
                          {album.title}
                        </h3>
                        <div className="mt-2.5 flex items-center gap-3 text-xs text-muted">
                          <span className="inline-flex items-center gap-1">
                            <Heart className="h-3.5 w-3.5 text-apricot" />
                            {album.likes.length}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageCircle className="h-3.5 w-3.5 text-forest" />
                            {album.comments.length}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeAlbum && lightboxIdx !== null && activeAlbum.media[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLightboxIdx(null)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <button
            onClick={() => setLightboxIdx(null)}
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>

          {activeAlbum.media.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx(
                    (lightboxIdx - 1 + activeAlbum.media.length) % activeAlbum.media.length
                  );
                }}
                className="absolute left-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % activeAlbum.media.length);
                }}
                className="absolute right-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="flex max-h-[86vh] max-w-4xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeAlbum.media[lightboxIdx].url}
              alt={activeAlbum.media[lightboxIdx].originalName}
              className="max-h-[78vh] rounded-2xl object-contain shadow-2xl"
            />
            <div className="mt-3 text-xs font-semibold text-white/80">
              {lightboxIdx + 1} / {activeAlbum.media.length} · 크는나무 어린이집
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
