"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Camera,
  FolderOpen,
  Home,
  Megaphone,
  ShieldCheck,
  UserCircle,
} from "lucide-react";
import { useApp } from "./AppProvider";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user } = useApp();

  const isStaff =
    user &&
    (user.role === "admin" || user.role === "teacher") &&
    user.approvalStatus === "approved";

  const items = [
    { label: "홈", href: "/", icon: Home, match: (p: string) => p === "/" },
    {
      label: "소식",
      href: "/news",
      icon: Megaphone,
      match: (p: string) => p.startsWith("/news"),
    },
    {
      label: "사진첩",
      href: "/albums",
      icon: Camera,
      match: (p: string) => p.startsWith("/albums") || p.startsWith("/videos"),
    },
    {
      label: "자료실",
      href: "/community/resources",
      icon: FolderOpen,
      match: (p: string) => p.startsWith("/community"),
    },
    isStaff
      ? {
          label: "관리자",
          href: "/admin",
          icon: ShieldCheck,
          match: (p: string) => p.startsWith("/admin"),
        }
      : {
          label: user ? "내정보" : "로그인",
          href: "/auth",
          icon: UserCircle,
          match: (p: string) => p.startsWith("/auth"),
        },
  ];

  return (
    <nav
      aria-label="모바일 하단 메뉴"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-forest/12 bg-white/95 backdrop-blur-md lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition ${
                active ? "text-forest" : "text-muted hover:text-forest-dark"
              }`}
            >
              <div
                className={`flex h-8 w-12 items-center justify-center rounded-full transition ${
                  active ? "bg-sage text-forest-dark" : ""
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
