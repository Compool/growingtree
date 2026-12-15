"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Lock,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  UserCircle,
  X,
} from "lucide-react";
import { useApp } from "./AppProvider";

interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string; badge?: string }[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "어린이집 소개",
    href: "/about",
    children: [
      { label: "원장님 인사말", href: "/about#greeting" },
      { label: "교육철학 & 비전", href: "/about#philosophy" },
      { label: "교직원 & 시설 안내", href: "/about#facilities" },
      { label: "오시는 길", href: "/about#location" },
    ],
  },
  {
    label: "보육 프로그램",
    href: "/programs",
    children: [
      { label: "연령별 반 소개", href: "/programs#classes" },
      { label: "하루 일과표", href: "/programs#schedule" },
      { label: "자연·숲 특성화 활동", href: "/programs#special" },
    ],
  },
  {
    label: "크는나무 소식",
    href: "/news",
    children: [
      { label: "공지사항 · 가정통신문", href: "/news?tab=notice" },
      { label: "이달의 식단표", href: "/news?tab=meals" },
      { label: "행사 일정 캘린더", href: "/news?tab=events" },
    ],
  },
  {
    label: "우리 아이들",
    href: "/albums",
    children: [
      { label: "사진첩", href: "/albums", badge: "학부모" },
      { label: "동영상 갤러리", href: "/videos", badge: "학부모" },
    ],
  },
  {
    label: "소통 & 자료실",
    href: "/community/guestbook",
    children: [
      { label: "방명록", href: "/community/guestbook" },
      { label: "자료실 (서식·계획안)", href: "/community/resources" },
      { label: "입학 안내 · 상담신청", href: "/community/admission" },
    ],
  },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isStaff =
    user &&
    (user.role === "admin" || user.role === "teacher") &&
    user.approvalStatus === "approved";

  const roleLabel =
    user?.role === "admin"
      ? "원장"
      : user?.role === "teacher"
      ? "교사"
      : user?.approvalStatus === "approved"
      ? "학부모"
      : "승인대기";

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-forest/10 bg-cream/92 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center" aria-label="크는나무 어린이집 홈">
          <img
            src="/img/logo-horizontal.svg"
            alt="크는나무 어린이집"
            className="h-12 w-auto sm:h-13"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href ||
              (item.children && item.children.some((c) => pathname === c.href.split("?")[0].split("#")[0]));
            return (
              <div key={item.label} className="group relative">
                <Link
                  href={item.href}
                  className={`flex items-center gap-1 rounded-full px-4 py-2 text-[15px] font-bold transition ${
                    active
                      ? "bg-sage text-forest-dark"
                      : "text-earth hover:bg-sage/70 hover:text-forest"
                  }`}
                >
                  {item.label}
                  {item.children && (
                    <ChevronDown className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:rotate-180" />
                  )}
                </Link>

                {item.children && (
                  <div className="invisible absolute left-0 top-full pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100">
                    <div className="w-52 rounded-2xl border border-forest/12 bg-white p-2 shadow-xl">
                      {item.children.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-earth transition hover:bg-sage hover:text-forest-dark"
                        >
                          <span>{sub.label}</span>
                          {sub.badge && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-sage px-2 py-0.5 text-[11px] font-bold text-forest">
                              <Lock className="h-2.5 w-2.5" />
                              {sub.badge}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <div className="flex items-center gap-1.5 rounded-full bg-sage px-3 py-1.5 text-xs font-bold text-forest-dark">
                <UserCircle className="h-4 w-4 text-forest" />
                <span>{user.fullName}</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] text-forest">
                  {roleLabel}
                </span>
              </div>
              {isStaff && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full bg-forest-dark px-3.5 py-2 text-xs font-bold text-white transition hover:bg-forest"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  관리자
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-full border border-forest/20 bg-white px-3 py-2 text-xs font-bold text-muted transition hover:bg-sand hover:text-earth"
              >
                <LogOut className="h-3.5 w-3.5" />
                로그아웃
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="btn-forest inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold shadow-sm"
            >
              <LogIn className="h-4 w-4" />
              학부모 로그인
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-forest/15 bg-white text-forest-dark lg:hidden"
          aria-label="메뉴 열기"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-forest/10 bg-white px-4 pb-6 pt-3 shadow-lg lg:hidden">
          <div className="mb-4 flex items-center justify-between rounded-2xl bg-sage p-3">
            {user ? (
              <div className="flex w-full items-center justify-between gap-2">
                <div className="text-sm font-bold text-forest-dark">
                  {user.fullName}{" "}
                  <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-xs text-forest">
                    {roleLabel}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {isStaff && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-full bg-forest-dark px-3 py-1.5 text-xs font-bold text-white"
                    >
                      관리자
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-muted"
                  >
                    로그아웃
                  </button>
                </div>
              </div>
            ) : (
              <Link
                href="/auth"
                onClick={() => setMobileOpen(false)}
                className="btn-forest flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold"
              >
                <LogIn className="h-4 w-4" />
                학부모 · 교직원 로그인 / 회원가입
              </Link>
            )}
          </div>

          <div className="space-y-3">
            {NAV_ITEMS.map((item) => (
              <div key={item.label} className="rounded-2xl border border-forest/10 p-3">
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block text-sm font-extrabold text-forest-dark"
                >
                  {item.label}
                </Link>
                {item.children && (
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {item.children.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg bg-cream px-2.5 py-2 text-xs font-medium text-earth hover:bg-sage"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
