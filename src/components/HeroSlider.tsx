"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useApp } from "./AppProvider";

const SLIDES = [
  {
    id: "storybook",
    image: "/img/hero-main-storybook.jpg",
    badge: "햇살 아래 스스로 자라는 자연 친화 보육공간",
    title: "아이의 하루가\n푸른 숲처럼 자라나는 곳,\n크는나무 어린이집",
    description:
      "숲 체험과 텃밭 가꾸기, 따뜻한 놀이 일상 속에서 아이 스스로 호기심을 키우고 학부모님과 매일의 성장을 안전하게 나눕니다.",
    primaryCta: { label: "입학 상담 신청", href: "/community/admission" },
    secondaryCta: { label: "시설 둘러보기", href: "/about#facilities" },
  },
  {
    id: "classroom",
    image: "/img/hero-classroom-sunlight.jpg",
    badge: "자연광과 친환경 원목으로 채운 안심 보육실",
    title: "매일 아침 설레며\n등원하는 따뜻하고\n깨끗한 우리 교실",
    description:
      "연령별 발달에 맞춘 원목 교구와 그림책 도서관, 매일 꼼꼼히 관리하는 위생·영양 시스템으로 안심할 수 있는 하루를 약속합니다.",
    primaryCta: { label: "보육 프로그램 보기", href: "/programs" },
    secondaryCta: { label: "이달의 식단표", href: "/news?tab=meals" },
  },
];

export function HeroSlider() {
  const { settings } = useApp();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const slide = SLIDES[index];

  return (
    <section
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="relative flex min-h-[500px] items-center bg-cover bg-right transition-all duration-700 sm:min-h-[580px]"
        style={{ backgroundImage: `url('${slide.image}')` }}
      >
        {/* Warm cream left gradient for clear typography contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(95deg, rgba(253,251,247,0.94) 0%, rgba(253,251,247,0.82) 38%, rgba(253,251,247,0.18) 72%, rgba(253,251,247,0.02) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-24 pt-14 sm:px-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sprout/20 px-4 py-1.5 text-xs font-extrabold text-forest-dark sm:text-sm">
              <Sparkles className="h-3.5 w-3.5 text-forest" />
              {index === 0 && settings?.slogan ? settings.slogan : slide.badge}
            </span>

            <h1 className="mt-5 whitespace-pre-line text-3xl font-extrabold leading-[1.28] tracking-tight text-forest-dark sm:text-5xl">
              {index === 0 && settings?.daycareName
                ? `아이의 하루가\n푸른 숲처럼 자라나는 곳,\n${settings.daycareName}`
                : slide.title}
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-earth/80 sm:text-base">
              {slide.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={slide.primaryCta.href}
                className="btn-forest inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold shadow-md sm:text-base"
              >
                {slide.primaryCta.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={slide.secondaryCta.href}
                className="inline-flex items-center gap-2 rounded-2xl border border-forest/25 bg-white/90 px-6 py-3.5 text-sm font-bold text-forest-dark shadow-xs transition hover:bg-white sm:text-base"
              >
                {slide.secondaryCta.label}
              </Link>
            </div>

            {/* Slide Controls */}
            <div className="mt-8 flex items-center gap-3">
              <button
                onClick={() => setIndex((index - 1 + SLIDES.length) % SLIDES.length)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-forest/20 bg-white/85 text-forest-dark hover:bg-white"
                aria-label="이전 슬라이드"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2">
                {SLIDES.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => setIndex(i)}
                    className={`h-2.5 rounded-full transition-all ${
                      i === index ? "w-8 bg-forest" : "w-2.5 bg-forest/25"
                    }`}
                    aria-label={`슬라이드 ${i + 1}`}
                  />
                ))}
              </div>
              <button
                onClick={() => setIndex((index + 1) % SLIDES.length)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-forest/20 bg-white/85 text-forest-dark hover:bg-white"
                aria-label="다음 슬라이드"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Organic Wave SVG Divider */}
        <img
          src="/img/divider-hero-wave.svg"
          alt=""
          className="pointer-events-none absolute -bottom-px left-0 right-0 z-20 h-16 w-full sm:h-24"
        />
      </div>
    </section>
  );
}
