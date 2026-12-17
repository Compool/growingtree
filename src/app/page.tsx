"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Camera,
  FileDown,
  Heart,
  Lock,
  MapPin,
  MessageSquareHeart,
  Phone,
  PlayCircle,
  Sprout,
  Utensils,
} from "lucide-react";
import { HeroSlider } from "@/components/HeroSlider";
import { useApp } from "@/components/AppProvider";
import type { CalendarEvent, MealPlan, Post } from "@/lib/types";

type PostWithLock = Post & { locked?: boolean };

const QUICK_LINKS = [
  {
    title: "이달의 식단표",
    desc: "영양·알레르기 안내",
    href: "/news?tab=meals",
    icon: Utensils,
    bg: "bg-amber-50 text-amber-700",
  },
  {
    title: "행사 일정",
    desc: "월간 원내 캘린더",
    href: "/news?tab=events",
    icon: CalendarDays,
    bg: "bg-emerald-50 text-forest",
  },
  {
    title: "사진첩",
    desc: "우리 아이 활동 앨범",
    href: "/albums",
    icon: Camera,
    bg: "bg-lime-50 text-forest-dark",
  },
  {
    title: "자료실",
    desc: "서식 · 보육계획안",
    href: "/community/resources",
    icon: FileDown,
    bg: "bg-orange-50 text-orange-700",
  },
  {
    title: "방명록 · 상담",
    desc: "응원글 · 입학문의",
    href: "/community/guestbook",
    icon: MessageSquareHeart,
    bg: "bg-teal-50 text-teal-700",
  },
];

export default function HomePage() {
  const { classes, settings } = useApp();
  const [notices, setNotices] = useState<PostWithLock[]>([]);
  const [albums, setAlbums] = useState<PostWithLock[]>([]);
  const [videos, setVideos] = useState<PostWithLock[]>([]);
  const [meals, setMeals] = useState<MealPlan[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [canSeePrivate, setCanSeePrivate] = useState(false);

  useEffect(() => {
    async function loadHome() {
      const [noticeRes, newsRes, albumRes, videoRes, mealRes, evtRes] =
        await Promise.all([
          fetch("/api/posts?boardType=notice"),
          fetch("/api/posts?boardType=newsletter"),
          fetch("/api/posts?boardType=photo"),
          fetch("/api/posts?boardType=video"),
          fetch("/api/meals"),
          fetch("/api/events"),
        ]);

      const [nData, nlData, aData, vData, mData, eData] = await Promise.all([
        noticeRes.json(),
        newsRes.json(),
        albumRes.json(),
        videoRes.json(),
        mealRes.json(),
        evtRes.json(),
      ]);

      const combinedNews = [...(nData.posts || []), ...(nlData.posts || [])]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5);

      setNotices(combinedNews);
      setAlbums((aData.posts || []).slice(0, 3));
      setVideos((vData.posts || []).slice(0, 2));
      setCanSeePrivate(Boolean(aData.canSeePrivate));
      setMeals((mData.meals || []).slice(0, 3));
      setEvents((eData.events || []).slice(0, 4));
    }
    void loadHome();
  }, []);

  return (
    <div>
      <HeroSlider />

      {/* Quick Links Strip */}
      <section className="relative z-20 mx-auto -mt-8 max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="card-storybook group flex flex-col items-center p-5 text-center transition hover:-translate-y-1 hover:border-forest/30"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.bg} transition group-hover:scale-105`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="mt-3 text-base font-extrabold text-forest-dark">
                  {item.title}
                </h2>
                <p className="mt-0.5 text-xs text-muted">{item.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Philosophy & Growth Stage Classes */}
      <section className="relative overflow-hidden py-16">
        <img
          src="/img/decor-botanical-leaves.svg"
          alt=""
          className="pointer-events-none absolute -right-8 top-4 w-56 opacity-20"
        />
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-forest">
                <Sprout className="h-3.5 w-3.5" /> Growing Tree Classes
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-forest-dark sm:text-3xl">
                나무의 성장처럼 단계별로 자라는 반 구성
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                아이의 발달 속도를 존중하는 자연 친화 놀이 중심 보육 과정을 운영합니다.
              </p>
            </div>
            <Link
              href="/programs"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:underline"
            >
              보육 프로그램 전체보기 <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {classes.map((cls, idx) => (
              <div
                key={cls.id}
                className="card-storybook flex flex-col justify-between p-6 transition hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className="rounded-full px-3 py-1 text-xs font-extrabold text-white"
                      style={{ backgroundColor: cls.accentColor }}
                    >
                      {cls.ageGroup}
                    </span>
                    <span className="text-xs font-bold text-muted">
                      정원 {cls.capacity}명
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-extrabold text-forest-dark">
                    {cls.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-forest">
                    {cls.tagline}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {cls.description}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-forest/10 pt-3 text-xs text-muted">
                  <span>담임: {cls.teacherName}</span>
                  <span className="font-bold text-forest">STEP 0{idx + 1}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-center rounded-2xl bg-sage/80 px-5 py-4">
            <img
              src="/img/icons-growth-stages.svg"
              alt="새싹반 잎새반 줄기반 열매반 성장 아이콘"
              className="h-16 w-auto sm:h-20"
            />
          </div>
        </div>
      </section>

      {/* News + Meal Plan + Upcoming Events */}
      <section className="relative bg-sage py-16">
        <img
          src="/img/decor-clouds-sun.svg"
          alt=""
          className="pointer-events-none absolute left-4 top-4 w-48 opacity-60"
        />
        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Notices & Newsletters */}
            <div className="card-storybook p-6 lg:col-span-2">
              <div className="flex items-center justify-between border-b border-forest/10 pb-3">
                <h2 className="text-xl font-extrabold text-forest-dark">
                  공지사항 · 가정통신문
                </h2>
                <Link
                  href="/news?tab=notice"
                  className="text-xs font-bold text-forest hover:underline"
                >
                  더보기 +
                </Link>
              </div>
              <div className="mt-3 divide-y divide-forest/10">
                {notices.map((item) => (
                  <Link
                    key={item.id}
                    href={`/news?tab=${item.boardType === "newsletter" ? "newsletter" : "notice"}`}
                    className="flex items-center justify-between gap-3 py-3.5 transition hover:text-forest"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.boardType === "newsletter"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-sage text-forest-dark"
                        }`}
                      >
                        {item.boardType === "newsletter" ? "가정통신문" : "공지"}
                      </span>
                      <span className="truncate text-sm font-semibold text-earth">
                        {item.title}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs text-muted">
                      {item.createdAt.slice(0, 10)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Meal Plan Preview */}
            <div className="card-storybook flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between border-b border-forest/10 pb-3">
                  <h2 className="flex items-center gap-1.5 text-xl font-extrabold text-forest-dark">
                    <Utensils className="h-5 w-5 text-apricot" />
                    이번 주 식단
                  </h2>
                  <Link
                    href="/news?tab=meals"
                    className="text-xs font-bold text-forest hover:underline"
                  >
                    전체 식단표 +
                  </Link>
                </div>
                <div className="mt-4 space-y-3">
                  {meals.map((meal) => (
                    <div
                      key={meal.id}
                      className="rounded-2xl bg-sand/80 p-3.5 text-xs"
                    >
                      <div className="font-extrabold text-forest-dark">
                        {meal.mealDate}
                      </div>
                      <p className="mt-1 font-medium text-earth">
                        <span className="font-bold text-forest">점심:</span>{" "}
                        {meal.lunchMenu}
                      </p>
                      <p className="mt-0.5 text-muted">
                        간식: {meal.morningSnack} / {meal.afternoonSnack}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 rounded-xl bg-sage px-3 py-2 text-[11px] text-forest-dark">
                식약처 기준 19종 알레르기 유발식품 표시를 준수합니다.
              </div>
            </div>
          </div>

          {/* Upcoming Events Strip */}
          <div className="card-storybook mt-6 p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-forest-dark">
                <CalendarDays className="h-5 w-5 text-forest" />
                이달의 주요 행사 일정
              </h2>
              <Link
                href="/news?tab=events"
                className="text-xs font-bold text-forest hover:underline"
              >
                캘린더 보기 +
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {events.map((evt) => (
                <div
                  key={evt.id}
                  className="rounded-2xl border border-forest/10 bg-cream p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-forest">{evt.startDate}</span>
                    <span className="rounded-full bg-sage px-2 py-0.5 font-bold text-forest-dark">
                      {evt.category}
                    </span>
                  </div>
                  <div className="mt-2 text-sm font-extrabold text-earth">
                    {evt.title}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted">
                    {evt.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Media Gallery Preview (Albums & Videos with Privacy Protection) */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-sage px-3 py-1 text-xs font-extrabold text-forest">
                <Lock className="h-3 w-3" /> 승인 학부모 · 교직원 전용
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-forest-dark sm:text-3xl">
                우리 아이들 사진첩 &amp; 동영상
              </h2>
              <p className="mt-1 text-sm text-muted">
                영유아 초상권 보호를 위해 승인된 학부모·교직원 로그인 후 선명하게 열람할 수 있습니다.
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/albums"
                className="rounded-xl border border-forest/20 bg-white px-4 py-2 text-xs font-bold text-forest-dark hover:bg-sage"
              >
                사진첩 전체보기
              </Link>
              <Link
                href="/videos"
                className="rounded-xl border border-forest/20 bg-white px-4 py-2 text-xs font-bold text-forest-dark hover:bg-sage"
              >
                동영상 전체보기
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {albums.map((album) => {
              const cover = album.media?.[0]?.thumbnailUrl || album.media?.[0]?.url;
              return (
                <Link
                  key={album.id}
                  href="/albums"
                  className="card-storybook group overflow-hidden transition hover:-translate-y-1"
                >
                  <div className="relative aspect-4/3 overflow-hidden bg-sage">
                    {canSeePrivate && cover ? (
                      <img
                        src={cover}
                        alt={album.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="relative flex h-full w-full flex-col items-center justify-center bg-sage/90 p-5 text-center">
                        <img
                          src="/img/banner-subpage-nature.jpg"
                          alt=""
                          className="absolute inset-0 h-full w-full object-cover opacity-35 blur-xs"
                        />
                        <div className="relative z-10 flex flex-col items-center">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-forest shadow-sm">
                            <Lock className="h-5 w-5" />
                          </div>
                          <span className="mt-2.5 text-xs font-extrabold text-forest-dark">
                            학부모 승인 회원 전용 앨범
                          </span>
                          <span className="mt-0.5 text-[11px] text-muted">
                            로그인 후 사진 {album.media.length}장 보기
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span className="font-bold text-forest">
                        {album.category || "활동 사진"}
                      </span>
                      <span>{album.createdAt.slice(0, 10)}</span>
                    </div>
                    <h3 className="mt-1.5 line-clamp-1 text-base font-extrabold text-forest-dark">
                      {album.title}
                    </h3>
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="h-3.5 w-3.5 text-apricot" />
                        {album.likes.length}
                      </span>
                      <span>사진 {album.media.length}장</span>
                    </div>
                  </div>
                </Link>
              );
            })}

            {videos.slice(0, 1).map((vid) => (
              <Link
                key={vid.id}
                href="/videos"
                className="card-storybook group overflow-hidden transition hover:-translate-y-1"
              >
                <div className="relative aspect-4/3 overflow-hidden bg-forest-dark/10">
                  {canSeePrivate ? (
                    <>
                      <img
                        src={vid.media?.[0]?.thumbnailUrl || "/img/hero-main-storybook.jpg"}
                        alt={vid.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                        <PlayCircle className="h-14 w-14 text-white drop-shadow-md" />
                      </div>
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-sand p-5 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-forest shadow-sm">
                        <PlayCircle className="h-6 w-6" />
                      </div>
                      <span className="mt-2.5 text-xs font-extrabold text-forest-dark">
                        동영상 갤러리 (로그인 필요)
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span className="font-bold text-apricot">동영상</span>
                    <span>{vid.createdAt.slice(0, 10)}</span>
                  </div>
                  <h3 className="mt-1.5 line-clamp-1 text-base font-extrabold text-forest-dark">
                    {vid.title}
                  </h3>
                  <p className="mt-2 text-xs text-muted">
                    MP4 직접 업로드 및 YouTube 일부공개 영상 지원
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Location & Admission CTA Band */}
      <section className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
        <div className="card-storybook overflow-hidden bg-linear-to-r from-sage via-cream to-sand p-7 sm:p-10">
          <div className="grid items-center gap-6 md:grid-cols-3">
            <div className="md:col-span-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-forest">
                Visit Growing Tree Daycare
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-forest-dark">
                크는나무 어린이집 방문 및 입학 상담 안내
              </h2>
              <div className="mt-3 space-y-1.5 text-sm text-earth/85">
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-forest" />
                  {settings?.address || "서울특별시 강서구 가로공원로84길 42 (화곡동)"}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-forest" />
                  {settings?.phone || "02-2699-9424"} ({settings?.operatingHours || "평일 07:30 ~ 19:30 (연장보육 19:30까지 운영)"})
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row md:flex-col">
              <Link
                href="/community/admission"
                className="btn-forest rounded-2xl px-6 py-3.5 text-center text-sm font-bold shadow-sm"
              >
                온라인 입학상담 신청
              </Link>
              <Link
                href="/about#location"
                className="rounded-2xl border border-forest/25 bg-white px-6 py-3.5 text-center text-sm font-bold text-forest-dark hover:bg-sage"
              >
                오시는 길 자세히 보기
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
