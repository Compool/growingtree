"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  Download,
  FileText,
  Megaphone,
  Pin,
  Plus,
  Trash2,
  Utensils,
} from "lucide-react";
import { SubpageBanner } from "@/components/SubpageBanner";
import { useApp } from "@/components/AppProvider";
import type { CalendarEvent, EventCategory, MealPlan, Post } from "@/lib/types";

type TabType = "notice" | "newsletter" | "meals" | "events";

const ALLERGY_LEGEND =
  "1.난류 2.우유 3.메밀 4.땅콩 5.대두 6.밀 7.고등어 8.게 9.새우 10.돼지고기 11.복숭아 12.토마토 13.아황산류 14.호두 15.닭고기 16.쇠고기 17.오징어 18.조개류 19.잣";

function NewsContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as TabType) || "notice";
  const [tab, setTab] = useState<TabType>(initialTab);
  const { user } = useApp();
  const isStaff =
    Boolean(user && (user.role === "admin" || user.role === "teacher") && user.approvalStatus === "approved");

  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [meals, setMeals] = useState<MealPlan[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  // Form states
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPinned, setIsPinned] = useState(false);

  const [mealDate, setMealDate] = useState("2026-12-21");
  const [morningSnack, setMorningSnack] = useState("");
  const [lunchMenu, setLunchMenu] = useState("");
  const [afternoonSnack, setAfternoonSnack] = useState("");
  const [allergyNote, setAllergyNote] = useState("");

  const [evtTitle, setEvtTitle] = useState("");
  const [evtDate, setEvtDate] = useState("2026-12-28");
  const [evtCategory, setEvtCategory] = useState<EventCategory>("행사");
  const [evtDesc, setEvtDesc] = useState("");

  useEffect(() => {
    const paramTab = searchParams.get("tab") as TabType | null;
    if (paramTab && ["notice", "newsletter", "meals", "events"].includes(paramTab)) {
      setTab(paramTab);
    }
  }, [searchParams]);

  const loadData = useCallback(async () => {
    if (tab === "notice" || tab === "newsletter") {
      const res = await fetch(`/api/posts?boardType=${tab}`);
      const data = await res.json();
      setPosts(data.posts || []);
      setSelectedPost(null);
    } else if (tab === "meals") {
      const res = await fetch("/api/meals");
      const data = await res.json();
      setMeals(data.meals || []);
    } else if (tab === "events") {
      const res = await fetch("/api/events");
      const data = await res.json();
      setEvents(data.events || []);
    }
  }, [tab]);

  useEffect(() => {
    void loadData();
    setShowCreate(false);
    setStatusMsg("");
  }, [loadData]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        boardType: tab === "newsletter" ? "newsletter" : "notice",
        visibility: "public",
        category: tab === "newsletter" ? "가정통신문" : "공지사항",
        title,
        content,
        isPinned,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "등록에 실패했습니다.");
      return;
    }
    setTitle("");
    setContent("");
    setIsPinned(false);
    setShowCreate(false);
    setStatusMsg("새 게시글이 등록되었습니다.");
    await loadData();
  };

  const handleCreateMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/meals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mealDate,
        morningSnack,
        lunchMenu,
        afternoonSnack,
        allergyNote,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "식단 저장에 실패했습니다.");
      return;
    }
    setMorningSnack("");
    setLunchMenu("");
    setAfternoonSnack("");
    setAllergyNote("");
    setShowCreate(false);
    setStatusMsg("식단표가 저장되었습니다.");
    await loadData();
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: evtTitle,
        startDate: evtDate,
        endDate: evtDate,
        category: evtCategory,
        description: evtDesc,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "일정 저장에 실패했습니다.");
      return;
    }
    setEvtTitle("");
    setEvtDesc("");
    setShowCreate(false);
    setStatusMsg("행사 일정이 추가되었습니다.");
    await loadData();
  };

  const handleDeletePost = async (id: string) => {
    if (!confirm("정말 삭제하시겠습니까?")) return;
    await fetch(`/api/posts/${id}`, { method: "DELETE" });
    await loadData();
  };

  return (
    <div>
      <SubpageBanner
        category="크는나무 소식"
        title="공지 · 가정통신문 · 식단표 · 일정"
        subtitle="어린이집의 주요 소식과 이달의 건강한 급식 식단, 행사 일정을 한눈에 확인하세요."
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Tabs + Create Button */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "notice", label: "공지사항", icon: Megaphone },
                { id: "newsletter", label: "가정통신문", icon: FileText },
                { id: "meals", label: "이달의 식단표", icon: Utensils },
                { id: "events", label: "행사 일정", icon: CalendarDays },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold transition ${
                    tab === t.id
                      ? "bg-forest text-white shadow-sm"
                      : "border border-forest/15 bg-white text-earth hover:bg-sage"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {isStaff && (
            <button
              onClick={() => setShowCreate(!showCreate)}
              className="btn-forest inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold"
            >
              <Plus className="h-4 w-4" />
              {tab === "meals"
                ? "식단 추가"
                : tab === "events"
                ? "일정 추가"
                : "새 글 작성"}
            </button>
          )}
        </div>

        {statusMsg && (
          <div className="mt-4 rounded-2xl bg-sage px-4 py-3 text-sm font-bold text-forest-dark">
            {statusMsg}
          </div>
        )}

        {/* Staff Create Forms */}
        {showCreate && isStaff && (
          <div className="card-storybook mt-6 p-6">
            {(tab === "notice" || tab === "newsletter") && (
              <form onSubmit={handleCreatePost} className="space-y-4">
                <h3 className="text-lg font-extrabold text-forest-dark">
                  {tab === "notice" ? "공지사항 작성" : "가정통신문 작성"}
                </h3>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="제목을 입력하세요"
                  required
                  className="w-full rounded-xl border border-forest/20 bg-cream px-4 py-2.5 text-sm"
                />
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="내용을 입력하세요"
                  rows={5}
                  required
                  className="w-full rounded-xl border border-forest/20 bg-cream px-4 py-2.5 text-sm"
                />
                <label className="flex items-center gap-2 text-sm font-semibold text-earth">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                  />
                  상단 공지 고정
                </label>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="rounded-xl border border-forest/20 px-4 py-2 text-sm font-bold text-muted"
                  >
                    취소
                  </button>
                  <button type="submit" className="btn-forest rounded-xl px-5 py-2 text-sm font-bold">
                    등록하기
                  </button>
                </div>
              </form>
            )}

            {tab === "meals" && (
              <form onSubmit={handleCreateMeal} className="grid gap-4 sm:grid-cols-2">
                <h3 className="text-lg font-extrabold text-forest-dark sm:col-span-2">
                  식단표 등록 / 수정
                </h3>
                <div>
                  <label className="text-xs font-bold text-muted">날짜</label>
                  <input
                    type="date"
                    value={mealDate}
                    onChange={(e) => setMealDate(e.target.value)}
                    required
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-muted">알레르기 표기</label>
                  <input
                    value={allergyNote}
                    onChange={(e) => setAllergyNote(e.target.value)}
                    placeholder="예: 1:난류, 2:우유, 5:대두"
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-muted">오전 간식</label>
                  <input
                    value={morningSnack}
                    onChange={(e) => setMorningSnack(e.target.value)}
                    placeholder="예: 단호박 찐빵 · 유기농 우유"
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-muted">오후 간식</label>
                  <input
                    value={afternoonSnack}
                    onChange={(e) => setAfternoonSnack(e.target.value)}
                    placeholder="예: 제철 과일 · 고구마 스틱"
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-muted">점심 식단 *</label>
                  <input
                    value={lunchMenu}
                    onChange={(e) => setLunchMenu(e.target.value)}
                    placeholder="예: 현미밥, 소고기미역국, 두부조림, 시금치나물, 백김치"
                    required
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex justify-end gap-2 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="rounded-xl border border-forest/20 px-4 py-2 text-sm font-bold text-muted"
                  >
                    취소
                  </button>
                  <button type="submit" className="btn-forest rounded-xl px-5 py-2 text-sm font-bold">
                    저장
                  </button>
                </div>
              </form>
            )}

            {tab === "events" && (
              <form onSubmit={handleCreateEvent} className="grid gap-4 sm:grid-cols-2">
                <h3 className="text-lg font-extrabold text-forest-dark sm:col-span-2">
                  행사 일정 등록
                </h3>
                <input
                  value={evtTitle}
                  onChange={(e) => setEvtTitle(e.target.value)}
                  placeholder="행사명"
                  required
                  className="rounded-xl border border-forest/20 bg-cream px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={evtDate}
                    onChange={(e) => setEvtDate(e.target.value)}
                    required
                    className="flex-1 rounded-xl border border-forest/20 bg-cream px-3 py-2 text-sm"
                  />
                  <select
                    value={evtCategory}
                    onChange={(e) => setEvtCategory(e.target.value as EventCategory)}
                    className="rounded-xl border border-forest/20 bg-cream px-3 py-2 text-sm"
                  >
                    <option value="행사">행사</option>
                    <option value="견학">견학</option>
                    <option value="생일">생일</option>
                    <option value="학부모">학부모</option>
                    <option value="휴원">휴원</option>
                  </select>
                </div>
                <textarea
                  value={evtDesc}
                  onChange={(e) => setEvtDesc(e.target.value)}
                  placeholder="행사 상세 설명"
                  rows={3}
                  className="rounded-xl border border-forest/20 bg-cream px-3 py-2 text-sm sm:col-span-2"
                />
                <div className="flex justify-end gap-2 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="rounded-xl border border-forest/20 px-4 py-2 text-sm font-bold text-muted"
                  >
                    취소
                  </button>
                  <button type="submit" className="btn-forest rounded-xl px-5 py-2 text-sm font-bold">
                    등록
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 1 & 2: Notices / Newsletters */}
        {(tab === "notice" || tab === "newsletter") && (
          <div className="mt-6 space-y-4">
            {selectedPost ? (
              <div className="card-storybook p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest/10 pb-4">
                  <div>
                    <span className="rounded-full bg-sage px-3 py-1 text-xs font-bold text-forest-dark">
                      {selectedPost.category || (tab === "notice" ? "공지사항" : "가정통신문")}
                    </span>
                    <h2 className="mt-2 text-xl font-extrabold text-forest-dark">
                      {selectedPost.title}
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      작성자: {selectedPost.authorName} · 작성일: {selectedPost.createdAt.slice(0, 10)} · 조회 {selectedPost.viewCount}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {isStaff && (
                      <button
                        onClick={() => handleDeletePost(selectedPost.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> 삭제
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedPost(null)}
                      className="rounded-xl border border-forest/20 px-4 py-1.5 text-xs font-bold text-forest-dark hover:bg-sage"
                    >
                      목록으로
                    </button>
                  </div>
                </div>

                <div className="mt-6 whitespace-pre-line text-sm leading-7 text-earth">
                  {selectedPost.content}
                </div>

                {selectedPost.media.length > 0 && (
                  <div className="mt-6 rounded-2xl bg-sand p-4">
                    <div className="text-xs font-extrabold text-forest-dark">첨부파일</div>
                    <div className="mt-2 space-y-2">
                      {selectedPost.media.map((file) => (
                        <a
                          key={file.id}
                          href={`${file.url}?download=1&name=${encodeURIComponent(file.originalName)}&postId=${selectedPost.id}&assetId=${file.id}`}
                          className="flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-forest-dark hover:bg-sage"
                        >
                          <span className="truncate">{file.originalName}</span>
                          <span className="inline-flex items-center gap-1 text-xs text-forest">
                            <Download className="h-3.5 w-3.5" /> 다운로드
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="card-storybook divide-y divide-forest/10 overflow-hidden">
                {posts.length === 0 ? (
                  <div className="p-10 text-center text-sm text-muted">
                    등록된 게시글이 없습니다.
                  </div>
                ) : (
                  posts.map((post) => (
                    <button
                      key={post.id}
                      onClick={() => setSelectedPost(post)}
                      className="flex w-full flex-col justify-between gap-2 px-6 py-4 text-left transition hover:bg-sage/40 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {post.isPinned && (
                          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-sunshine/40 px-2.5 py-0.5 text-[11px] font-extrabold text-earth">
                            <Pin className="h-3 w-3" /> 고정
                          </span>
                        )}
                        <span className="truncate text-sm font-bold text-earth sm:text-base">
                          {post.title}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-3 text-xs text-muted">
                        <span>{post.authorName}</span>
                        <span>{post.createdAt.slice(0, 10)}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Meal Plans */}
        {tab === "meals" && (
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900">
              <strong>알레르기 유발식품 표시 안내 (식약처 19종):</strong> {ALLERGY_LEGEND}
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {meals.map((meal) => (
                <div key={meal.id} className="card-storybook flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between border-b border-forest/10 pb-2.5">
                      <span className="text-base font-extrabold text-forest-dark">
                        {meal.mealDate}
                      </span>
                      {isStaff && (
                        <button
                          onClick={async () => {
                            await fetch("/api/meals", {
                              method: "DELETE",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ id: meal.id }),
                            });
                            await loadData();
                          }}
                          className="text-xs text-red-500 hover:underline"
                        >
                          삭제
                        </button>
                      )}
                    </div>
                    <div className="mt-3 space-y-2.5 text-sm">
                      <div className="rounded-xl bg-cream p-3">
                        <span className="text-xs font-extrabold text-apricot">오전 간식</span>
                        <p className="mt-0.5 text-earth">{meal.morningSnack || "-"}</p>
                      </div>
                      <div className="rounded-xl bg-sage p-3">
                        <span className="text-xs font-extrabold text-forest">점심 식단</span>
                        <p className="mt-0.5 font-semibold text-forest-dark">
                          {meal.lunchMenu}
                        </p>
                      </div>
                      <div className="rounded-xl bg-sand p-3">
                        <span className="text-xs font-extrabold text-amber-700">오후 간식</span>
                        <p className="mt-0.5 text-earth">{meal.afternoonSnack || "-"}</p>
                      </div>
                    </div>
                  </div>
                  {meal.allergyNote && (
                    <div className="mt-3 text-[11px] text-muted">
                      알레르기: {meal.allergyNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Events */}
        {tab === "events" && (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {events.map((evt) => (
              <div key={evt.id} className="card-storybook flex items-start justify-between gap-4 p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-forest px-3 py-0.5 text-xs font-bold text-white">
                      {evt.startDate}
                    </span>
                    <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-bold text-forest-dark">
                      {evt.category}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-lg font-extrabold text-forest-dark">
                    {evt.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted">{evt.description}</p>
                </div>
                {isStaff && (
                  <button
                    onClick={async () => {
                      await fetch("/api/events", {
                        method: "DELETE",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: evt.id }),
                      });
                      await loadData();
                    }}
                    className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                    aria-label="일정 삭제"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function NewsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted">불러오는 중...</div>}>
      <NewsContent />
    </Suspense>
  );
}
