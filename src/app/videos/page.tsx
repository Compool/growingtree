"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Film,
  Heart,
  Link2,
  MessageCircle,
  PlayCircle,
  Send,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { SubpageBanner } from "@/components/SubpageBanner";
import { PrivateMediaGate } from "@/components/PrivateMediaGate";
import { useApp } from "@/components/AppProvider";
import type { MediaAsset, Post } from "@/lib/types";

export default function VideosPage() {
  const { user, classes, loading: authLoading } = useApp();
  const [videos, setVideos] = useState<Post[]>([]);
  const [canSeePrivate, setCanSeePrivate] = useState(false);
  const [canUpload, setCanUpload] = useState(false);
  const [loading, setLoading] = useState(true);

  const [selectedClass, setSelectedClass] = useState("all");
  const [activeVideo, setActiveVideo] = useState<Post | null>(null);
  const [commentText, setCommentText] = useState("");

  // Hybrid Uploader
  const [showUploader, setShowUploader] = useState(false);
  const [mode, setMode] = useState<"file" | "youtube">("file");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [classId, setClassId] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadVideos = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ boardType: "video" });
    if (selectedClass !== "all") params.set("classId", selectedClass);
    const res = await fetch(`/api/posts?${params.toString()}`, { cache: "no-store" });
    const data = await res.json();
    setVideos(data.posts || []);
    setCanSeePrivate(Boolean(data.canSeePrivate));
    setCanUpload(Boolean(data.canUpload));
    setLoading(false);
  }, [selectedClass]);

  useEffect(() => {
    void loadVideos();
  }, [loadVideos, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setErrorMsg("");

    try {
      let uploadedMedia: MediaAsset[] = [];
      if (mode === "file") {
        if (!videoFile) throw new Error("업로드할 동영상 파일(MP4/MOV/WebM)을 선택해 주세요.");
        const formData = new FormData();
        formData.append("category", "video");
        formData.append("isPrivate", "true");
        formData.append("file", videoFile);
        const upRes = await fetch("/api/uploads", { method: "POST", body: formData });
        const upData = await upRes.json();
        if (!upRes.ok) throw new Error(upData.error || "동영상 업로드에 실패했습니다.");
        uploadedMedia = upData.files;
      } else if (!youtubeUrl.trim()) {
        throw new Error("YouTube 영상 주소(URL)를 입력해 주세요.");
      }

      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boardType: "video",
          visibility: "parents_only",
          classId: classId || undefined,
          category: "동영상",
          title,
          content,
          media: uploadedMedia,
          youtubeUrl: mode === "youtube" ? youtubeUrl : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "저장에 실패했습니다.");

      setTitle("");
      setContent("");
      setYoutubeUrl("");
      setVideoFile(null);
      setShowUploader(false);
      await loadVideos();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "업로드 오류가 발생했습니다.");
    } finally {
      setUploading(false);
    }
  };

  const handleLike = async (postId: string) => {
    const res = await fetch(`/api/posts/${postId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "like" }),
    });
    if (res.ok) {
      const data = await res.json();
      setActiveVideo(data.post);
      setVideos((prev) => prev.map((v) => (v.id === postId ? data.post : v)));
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVideo || !commentText.trim()) return;
    const res = await fetch(`/api/posts/${activeVideo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "comment", content: commentText }),
    });
    if (res.ok) {
      const data = await res.json();
      setActiveVideo(data.post);
      setVideos((prev) => prev.map((v) => (v.id === activeVideo.id ? data.post : v)));
      setCommentText("");
    }
  };

  const handleDelete = async (postId: string) => {
    if (!confirm("이 동영상을 삭제하시겠습니까?")) return;
    await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    setActiveVideo(null);
    await loadVideos();
  };

  const classNameById = (id?: string) =>
    classes.find((c) => c.id === id)?.name || "전체";

  return (
    <div>
      <SubpageBanner
        category="우리 아이들"
        title="동영상 갤러리"
        subtitle="생생한 원내 행사와 활동 영상을 MP4 직접 스트리밍 또는 YouTube 일부공개로 감상하세요."
      />

      {!authLoading && !loading && !canSeePrivate ? (
        <PrivateMediaGate title="동영상 갤러리" />
      ) : (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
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

            {canUpload && (
              <button
                onClick={() => setShowUploader(!showUploader)}
                className="btn-forest inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
              >
                <Film className="h-4 w-4" />
                동영상 올리기
              </button>
            )}
          </div>

          {/* Hybrid Upload Form */}
          {showUploader && canUpload && (
            <form onSubmit={handleSubmit} className="card-storybook mt-6 space-y-4 p-6">
              <div className="flex items-center justify-between border-b border-forest/10 pb-3">
                <h3 className="text-lg font-extrabold text-forest-dark">
                  동영상 등록 (하이브리드 모드)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowUploader(false)}
                  className="rounded-full p-1 text-muted hover:bg-sage"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode("file")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                    mode === "file"
                      ? "bg-forest text-white"
                      : "border border-forest/20 bg-cream text-earth"
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" /> MP4 · MOV 직접 업로드 (비공개)
                </button>
                <button
                  type="button"
                  onClick={() => setMode("youtube")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${
                    mode === "youtube"
                      ? "bg-forest text-white"
                      : "border border-forest/20 bg-cream text-earth"
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" /> YouTube 일부공개 링크 연동
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="영상 제목"
                  required
                  className="rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm sm:col-span-2"
                />
                <select
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  className="rounded-xl border border-forest/20 bg-cream px-3 py-2 text-xs font-bold"
                >
                  <option value="">전체 반</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="영상 소개 내용을 입력해 주세요."
                rows={3}
                required
                className="w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm"
              />

              {mode === "file" ? (
                <div className="rounded-2xl border-2 border-dashed border-forest/25 bg-sage/40 p-5 text-center">
                  <input
                    type="file"
                    accept="video/mp4,video/quicktime,video/webm"
                    onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                    className="text-xs"
                  />
                  <p className="mt-2 text-xs text-muted">
                    MP4, MOV(아이폰 촬영), WebM 지원 · 최대 200MB · 승인 회원만 스트리밍 재생 가능
                  </p>
                </div>
              ) : (
                <input
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="예: https://www.youtube.com/watch?v=... 또는 https://youtu.be/..."
                  className="w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm"
                />
              )}

              {errorMsg && (
                <div className="rounded-xl bg-red-50 px-4 py-2 text-xs font-bold text-red-600">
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
                  className="btn-forest rounded-xl px-5 py-2 text-xs font-bold disabled:opacity-50"
                >
                  {uploading ? "등록 중..." : "동영상 게시"}
                </button>
              </div>
            </form>
          )}

          {/* Active Video Player */}
          {activeVideo && (
            <div className="card-storybook mt-6 p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-forest/10 pb-4">
                <div>
                  <span className="rounded-full bg-sage px-3 py-0.5 text-xs font-bold text-forest-dark">
                    {classNameById(activeVideo.classId)}
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold text-forest-dark">
                    {activeVideo.title}
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    {activeVideo.authorName} · {activeVideo.createdAt.slice(0, 10)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {canUpload && (
                    <button
                      onClick={() => handleDelete(activeVideo.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> 삭제
                    </button>
                  )}
                  <button
                    onClick={() => setActiveVideo(null)}
                    className="rounded-xl border border-forest/20 px-4 py-1.5 text-xs font-bold text-forest-dark hover:bg-sage"
                  >
                    목록으로
                  </button>
                </div>
              </div>

              {/* Video Player Area */}
              <div className="mt-5 overflow-hidden rounded-2xl bg-black">
                {activeVideo.media[0]?.assetType === "video_embed" ? (
                  <iframe
                    src={activeVideo.media[0].url}
                    title={activeVideo.title}
                    className="aspect-video w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : activeVideo.media[0]?.url ? (
                  <video
                    src={activeVideo.media[0].url}
                    controls
                    playsInline
                    className="aspect-video w-full"
                  />
                ) : (
                  <div className="flex aspect-video items-center justify-center text-sm text-white/70">
                    재생할 영상 소스가 없습니다.
                  </div>
                )}
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-earth">
                {activeVideo.content}
              </p>

              <div className="mt-6 border-t border-forest/10 pt-5">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleLike(activeVideo.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${
                      user && activeVideo.likes.includes(user.id)
                        ? "bg-apricot text-white"
                        : "bg-sand text-earth"
                    }`}
                  >
                    <Heart className="h-4 w-4" /> 좋아요 {activeVideo.likes.length}
                  </button>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-muted">
                    <MessageCircle className="h-4 w-4" /> 댓글 {activeVideo.comments.length}
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  {activeVideo.comments.map((cmt) => (
                    <div key={cmt.id} className="rounded-2xl bg-cream p-3.5 text-sm">
                      <div className="flex justify-between text-xs">
                        <span className="font-extrabold text-forest-dark">{cmt.authorName}</span>
                        <span className="text-muted">{cmt.createdAt.slice(0, 10)}</span>
                      </div>
                      <p className="mt-1 text-earth">{cmt.content}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleComment} className="mt-4 flex gap-2">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="영상 감상 댓글을 남겨주세요..."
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
          )}

          {/* Video Cards */}
          {!activeVideo && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {videos.length === 0 ? (
                <div className="card-storybook col-span-full p-12 text-center text-sm text-muted">
                  등록된 동영상이 없습니다.
                </div>
              ) : (
                videos.map((vid) => {
                  const asset = vid.media[0];
                  return (
                    <button
                      key={vid.id}
                      onClick={() => setActiveVideo(vid)}
                      className="card-storybook group overflow-hidden text-left transition hover:-translate-y-1"
                    >
                      <div className="relative aspect-video overflow-hidden bg-forest-dark/15">
                        <img
                          src={asset?.thumbnailUrl || "/img/hero-main-storybook.jpg"}
                          alt={vid.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <PlayCircle className="h-14 w-14 text-white drop-shadow-md transition group-hover:scale-110" />
                        </div>
                        <span className="absolute right-2.5 top-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-bold text-white">
                          {asset?.assetType === "video_embed" ? "YouTube" : "직접 스트리밍"}
                        </span>
                      </div>
                      <div className="p-4">
                        <div className="flex justify-between text-xs text-muted">
                          <span className="font-bold text-forest">
                            {classNameById(vid.classId)}
                          </span>
                          <span>{vid.createdAt.slice(0, 10)}</span>
                        </div>
                        <h3 className="mt-1.5 line-clamp-1 text-base font-extrabold text-forest-dark">
                          {vid.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-muted">
                          {vid.content}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
