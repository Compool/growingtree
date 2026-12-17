"use client";

import React, { useState } from "react";
import {
  Bus,
  Clock,
  ExternalLink,
  HeartHandshake,
  Leaf,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { SubpageBanner } from "@/components/SubpageBanner";
import { useApp } from "@/components/AppProvider";

const FACILITIES = [
  {
    title: "자연광 원목 보육실",
    desc: "큰 창으로 사계절 자연광이 들어오는 친환경 자작나무 교구 보육 공간",
    image: "/img/hero-classroom-sunlight.jpg",
  },
  {
    title: "크는나무 햇살 정원 & 텃밭",
    desc: "방울토마토·상추·허브를 직접 심고 가꾸는 생태 놀이 정원",
    image: "/img/hero-main-storybook.jpg",
  },
  {
    title: "그림책 도서관 & 미술 아뜰리에",
    desc: "수채화·자연물 조형과 편안한 그림책 읽기가 어우러진 감성 공간",
    image: "/img/banner-subpage-nature.jpg",
  },
  {
    title: "자연물 탐색 교구 코너",
    desc: "계절별 나뭇잎·솔방울·꽃을 관찰하며 오감을 자극하는 탐구 영역",
    image: "/img/decor-botanical-watercolor-set.jpg",
  },
];

const STAFF = [
  { name: "김나무 원장", role: "원장 · 유아교육학 석사", note: "18년 경력 자연친화 보육 전문가" },
  { name: "이초록 선생님", role: "새싹반 담임 (만 0~1세)", note: "영아 발달 및 애착 보육 전담" },
  { name: "박서윤 선생님", role: "잎새반 담임 (만 2세)", note: "그림책 놀이·언어 표현 지도" },
  { name: "정하은 선생님", role: "줄기반 담임 (만 3세)", note: "숲 체험·생태 미술 프로그램 담당" },
  { name: "최유진 선생님", role: "열매반 담임 (만 4~5세)", note: "누리과정 프로젝트·초등 연계 지도" },
  { name: "한영양 조리사님", role: "영양·위생 관리", note: "친환경 식재료 당일 조리 원칙" },
];

export default function AboutPage() {
  const { settings } = useApp();
  const [selectedFacility, setSelectedFacility] = useState<(typeof FACILITIES)[0] | null>(null);
  const [mapMode, setMapMode] = useState<"interactive" | "naver_image">("interactive");

  return (
    <div>
      <SubpageBanner
        category="어린이집 소개"
        title="햇살 아래 자라는 크는나무"
        subtitle="아이의 웃음과 자연의 숨결이 함께 머무는 따뜻한 보육 공간을 소개합니다."
      />

      {/* Director Greeting */}
      <section id="greeting" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="card-storybook overflow-hidden p-7 sm:p-10">
          <div className="grid items-center gap-8 md:grid-cols-3">
            <div className="flex flex-col items-center text-center">
              <div className="h-44 w-44 overflow-hidden rounded-full border-4 border-sage bg-cream p-2 shadow-md">
                <img
                  src="/img/logo-emblem-concept.jpg"
                  alt="크는나무 어린이집 심볼"
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              <div className="mt-4 text-lg font-extrabold text-forest-dark">
                {settings?.directorName || "김나무"} 원장
              </div>
              <div className="text-xs font-semibold text-forest">
                {settings?.daycareName || "크는나무 어린이집"}
              </div>
            </div>

            <div className="md:col-span-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-sage px-3 py-1 text-xs font-extrabold text-forest">
                <Sparkles className="h-3.5 w-3.5" /> 원장님 인사말
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-forest-dark">
                “작은 씨앗이 푸른 나무로 자라듯, 아이의 내일을 정성껏 키웁니다.”
              </h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-earth/85 sm:text-base">
                {settings?.directorGreeting}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section id="philosophy" className="bg-sage py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <span className="text-xs font-extrabold uppercase tracking-wider text-forest">
              Core Philosophy
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-forest-dark sm:text-3xl">
              크는나무 3대 교육 철학
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="card-storybook p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-forest">
                <Leaf className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-forest-dark">
                자연과 함께하는 숲·텃밭 보육
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                계절의 변화를 몸소 느끼는 주 2회 숲 산책과 텃밭 가꾸기로 건강한 신체와 생태 감수성을 기릅니다.
              </p>
            </div>

            <div className="card-storybook p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <HeartHandshake className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-forest-dark">
                아이 주도 놀이와 존중의 소통
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                정해진 결과물보다 아이의 질문과 탐색 과정을 응원하며 스스로 생각하고 표현하는 힘을 키웁니다.
              </p>
            </div>

            <div className="card-storybook p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-forest-dark">
                투명하고 안전한 안심 환경
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                친환경 식단·알레르기 관리, 철저한 위생 소독, 승인제 기반의 안전한 사진·소식 공유로 신뢰를 지킵니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Staff & Facilities */}
      <section id="facilities" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-extrabold text-forest-dark">시설 둘러보기</h2>
        <p className="mt-1 text-sm text-muted">
          사진을 클릭하면 크게 보실 수 있습니다.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {FACILITIES.map((fac) => (
            <button
              key={fac.title}
              onClick={() => setSelectedFacility(fac)}
              className="card-storybook group overflow-hidden text-left transition hover:-translate-y-1"
            >
              <div className="aspect-16/10 overflow-hidden bg-sage">
                <img
                  src={fac.image}
                  alt={fac.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <h3 className="text-lg font-extrabold text-forest-dark">{fac.title}</h3>
                <p className="mt-1 text-sm text-muted">{fac.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Staff list */}
        <div className="mt-14">
          <h2 className="text-2xl font-extrabold text-forest-dark">함께하는 교직원 소개</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STAFF.map((member) => (
              <div key={member.name} className="card-storybook flex items-start gap-4 p-5">
                <img
                  src="/img/logo-symbol.svg"
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-full border border-forest/15 bg-cream p-1"
                />
                <div>
                  <h3 className="text-base font-extrabold text-forest-dark">{member.name}</h3>
                  <div className="text-xs font-bold text-forest">{member.role}</div>
                  <p className="mt-1 text-xs text-muted">{member.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Location */}
      <section id="location" className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <div className="card-storybook p-7 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-forest-dark">오시는 길</h2>
              <p className="mt-1 text-xs text-muted">
                크는나무어린이집 · 서울특별시 강서구 가로공원로84길 42 (화곡동)
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-sage p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setMapMode("interactive")}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 transition ${
                  mapMode === "interactive"
                    ? "bg-white text-forest-dark shadow-xs"
                    : "text-muted hover:text-forest-dark"
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" /> 실시간 지도
              </button>
              <button
                type="button"
                onClick={() => setMapMode("naver_image")}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 transition ${
                  mapMode === "naver_image"
                    ? "bg-white text-forest-dark shadow-xs"
                    : "text-muted hover:text-forest-dark"
                }`}
              >
                <MapPin className="h-3.5 w-3.5" /> 네이버 약도
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between gap-5 rounded-2xl bg-sage p-6">
              <div className="space-y-3.5 text-sm text-earth">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <span>
                    <strong>주소:</strong>{" "}
                    {settings?.address || "서울특별시 강서구 가로공원로84길 42 (화곡동)"}
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-5 w-5 shrink-0 text-forest" />
                  <span>
                    <strong>전화:</strong>{" "}
                    <a
                      href={`tel:${(settings?.phone || "02-2699-9424").replace(/[^0-9]/g, "")}`}
                      className="font-semibold text-forest-dark hover:underline"
                    >
                      {settings?.phone || "02-2699-9424"}
                    </a>
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="h-5 w-5 shrink-0 text-forest" />
                  <span>
                    <strong>운영시간:</strong>{" "}
                    {settings?.operatingHours || "평일 07:30 ~ 19:30 (연장보육 19:30까지 운영)"}
                  </span>
                </p>
                <p className="flex items-start gap-2.5">
                  <Bus className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <span>
                    <strong>교통 및 주차:</strong> 지하철 5호선 까치산역 4번 출구에서 784m / 원 앞 등·하원 안심 정차구역
                  </span>
                </p>
              </div>

              <div className="border-t border-forest/15 pt-4">
                <div className="mb-2 text-xs font-extrabold text-forest-dark">
                  지도 앱으로 바로 길찾기
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`https://map.naver.com/p/search/${encodeURIComponent("서울특별시 강서구 가로공원로84길 42 크는나무어린이집")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#03C75A] px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:opacity-90"
                  >
                    <Navigation className="h-3.5 w-3.5" /> 네이버 지도
                    <ExternalLink className="h-3 w-3 opacity-80" />
                  </a>
                  <a
                    href={`https://map.kakao.com/link/map/${encodeURIComponent("크는나무어린이집")},37.5357463,126.8409441`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#FEE500] px-3.5 py-2 text-xs font-extrabold text-[#191919] shadow-xs transition hover:opacity-90"
                  >
                    <MapPin className="h-3.5 w-3.5" /> 카카오맵
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("서울특별시 강서구 가로공원로84길 42 크는나무어린이집")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-forest/20 bg-white px-3.5 py-2 text-xs font-extrabold text-forest-dark shadow-xs transition hover:bg-cream"
                  >
                    구글 지도
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                </div>
              </div>
            </div>

            <div className="relative min-h-[300px] overflow-hidden rounded-2xl border border-forest/15 bg-sand shadow-xs">
              {mapMode === "interactive" ? (
                <iframe
                  title="크는나무어린이집 위치 지도"
                  src="https://maps.google.com/maps?q=37.5357463,126.8409441(%ED%81%AC%EB%8A%94%EB%82%98%EB%AC%B4%EC%96%B4%EB%A6%B0%EC%9D%B4%EC%A7%91)&z=17&hl=ko&output=embed"
                  className="h-full min-h-[300px] w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              ) : (
                <a
                  href={`https://map.naver.com/p/search/${encodeURIComponent("서울특별시 강서구 가로공원로84길 42 크는나무어린이집")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block h-full min-h-[300px] w-full"
                  title="클릭하면 네이버 지도에서 크게 볼 수 있습니다"
                >
                  <img
                    src="/img/map-location.jpg"
                    alt="크는나무어린이집 네이버 지도 약도 (서울특별시 강서구 가로공원로84길 42)"
                    className="h-full min-h-[300px] w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-forest-dark/85 px-3 py-1.5 text-[11px] font-bold text-white shadow-md">
                    네이버 지도 크게 보기 <ExternalLink className="h-3 w-3" />
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {selectedFacility && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => setSelectedFacility(null)}
        >
          <div
            className="max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <img
                src={selectedFacility.image}
                alt={selectedFacility.title}
                className="max-h-[70vh] w-full object-cover"
              />
              <button
                onClick={() => setSelectedFacility(null)}
                className="absolute right-3 top-3 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5">
              <h3 className="text-lg font-extrabold text-forest-dark">
                {selectedFacility.title}
              </h3>
              <p className="mt-1 text-sm text-muted">{selectedFacility.desc}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
