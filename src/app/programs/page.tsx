"use client";

import React from "react";
import { BookOpen, Clock, Music, Palette, Sprout, Sun, TreePine } from "lucide-react";
import { SubpageBanner } from "@/components/SubpageBanner";
import { useApp } from "@/components/AppProvider";

const DAILY_SCHEDULE = [
  { time: "07:30 ~ 09:30", title: "등원 및 통합 보육 · 건강 체크", desc: "선생님과 반가운 인사, 체온 확인 및 자유 놀이" },
  { time: "09:30 ~ 10:00", title: "손 씻기 및 오전 간식", desc: "제철 과일·유기농 간식으로 건강한 아침 에너지 충전" },
  { time: "10:00 ~ 11:30", title: "오전 자유놀이 · 숲/텃밭 바깥놀이", desc: "연령별 누리·표준보육 활동 및 실외 생태 산책" },
  { time: "11:30 ~ 12:30", title: "점심 식사 및 양치", desc: "친환경 식재료로 당일 조리한 균형 잡힌 식사" },
  { time: "12:30 ~ 14:30", title: "낮잠 및 편안한 휴식", desc: "잔잔한 클래식과 함께하는 개별 수면·휴식 시간" },
  { time: "14:30 ~ 15:30", title: "오후 간식 및 특성화 활동", desc: "동화·음악·오감미술·유아체육 등 즐거운 오후 활동" },
  { time: "15:30 ~ 19:30", title: "오후 자유놀이 · 순차 하원 및 연장보육", desc: "안전한 보호자 인계 및 연장보육 전담 교사 돌봄" },
];

const SPECIAL_PROGRAMS = [
  {
    icon: TreePine,
    title: "사계절 숲 체험 & 텃밭 가꾸기",
    desc: "매주 자연 생태공원에서 계절 식물·곤충을 관찰하고 원내 텃밭에서 모종 심기부터 수확·요리까지 경험합니다.",
    tag: "주 2회 · 전 연령",
  },
  {
    icon: Palette,
    title: "자연물 오감·조형 미술",
    desc: "나뭇잎 탁본, 흙 놀이, 수채화 퍼포먼스를 통해 감각을 깨우고 자신만의 생각을 자유롭게 표현합니다.",
    tag: "주 1회 · 만 1~5세",
  },
  {
    icon: BookOpen,
    title: "그림책 문학 확장 놀이",
    desc: "매달 선정한 우수 그림책을 함께 읽고 동극, 스토리텔링, 독후 활동으로 언어력과 공감 능력을 키웁니다.",
    tag: "매일 · 전 연령",
  },
  {
    icon: Music,
    title: "리듬 음악 & 바른 자세 유아체육",
    desc: "악기 연주와 신나는 신체 활동을 통해 대·소근육 발달과 바른 성장 습관을 길러줍니다.",
    tag: "주 1회 · 만 2~5세",
  },
];

export default function ProgramsPage() {
  const { classes } = useApp();

  return (
    <div>
      <SubpageBanner
        category="보육 프로그램"
        title="아이의 속도로 자라는 보육 과정"
        subtitle="표준보육과정과 누리과정에 크는나무만의 자연·숲 생태 철학을 담았습니다."
      />

      {/* Classes */}
      <section id="classes" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-forest">
              <Sprout className="h-3.5 w-3.5" /> 연령별 학급 안내
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-forest-dark">
              새싹에서 열매까지, 4단계 성장 반 구성
            </h2>
          </div>
          <img
            src="/img/icons-growth-stages.svg"
            alt="성장 단계 아이콘"
            className="h-14 w-auto"
          />
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-2">
          {classes.map((cls) => (
            <div key={cls.id} className="card-storybook p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="rounded-full px-3.5 py-1 text-xs font-extrabold text-white"
                    style={{ backgroundColor: cls.accentColor }}
                  >
                    {cls.ageGroup}
                  </span>
                  <h3 className="text-xl font-extrabold text-forest-dark">{cls.name}</h3>
                </div>
                <span className="text-xs font-bold text-muted">
                  정원 {cls.capacity}명 · {cls.teacherName}
                </span>
              </div>
              <p className="mt-3 text-sm font-bold text-forest">{cls.tagline}</p>
              <p className="mt-2 text-sm leading-relaxed text-earth/85">
                {cls.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Daily Schedule Timeline */}
      <section id="schedule" className="bg-sage py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-forest">
              <Clock className="h-3.5 w-3.5" /> Daily Routine
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-forest-dark">
              크는나무의 하루 일과표
            </h2>
            <p className="mt-1 text-sm text-muted">
              규칙적이고 안정감 있는 일과 속에서 놀이와 휴식의 균형을 지킵니다.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            {DAILY_SCHEDULE.map((item) => (
              <div
                key={item.time}
                className="card-storybook flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:gap-6"
              >
                <div className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sage px-3.5 py-2 text-sm font-extrabold text-forest-dark sm:w-40 sm:justify-center">
                  <Sun className="h-4 w-4 text-apricot" />
                  {item.time}
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-forest-dark">{item.title}</h3>
                  <p className="mt-0.5 text-sm text-muted">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Special Programs */}
      <section id="special" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <span className="text-xs font-extrabold uppercase tracking-wider text-forest">
            Special Programs
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-forest-dark">
            특성화 · 자연 생태 활동
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {SPECIAL_PROGRAMS.map((prog) => {
            const Icon = prog.icon;
            return (
              <div key={prog.title} className="card-storybook flex gap-4 p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sage text-forest">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-bold text-forest-dark">
                    {prog.tag}
                  </span>
                  <h3 className="mt-2 text-lg font-extrabold text-forest-dark">
                    {prog.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {prog.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
