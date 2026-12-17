"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Megaphone, X } from "lucide-react";
import { useApp } from "./AppProvider";

const STORAGE_KEY = "kn_popup_hide_until";

export function PopupNotice() {
  const { settings } = useApp();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!settings?.popupEnabled) return;
    try {
      const hideUntil = localStorage.getItem(STORAGE_KEY);
      if (hideUntil && Date.now() < Number(hideUntil)) return;
      setOpen(true);
    } catch {
      setOpen(true);
    }
  }, [settings?.popupEnabled]);

  if (!open || !settings?.popupEnabled) return null;

  const hideToday = () => {
    try {
      localStorage.setItem(STORAGE_KEY, String(Date.now() + 24 * 60 * 60 * 1000));
    } catch {
      // ignore
    }
    setOpen(false);
  };

  return (
    <div className="fixed bottom-24 right-4 z-50 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-3xl border border-forest/20 bg-white shadow-2xl lg:bottom-5 lg:right-5">
      <div className="flex items-center justify-between bg-forest px-5 py-3.5 text-white">
        <div className="flex items-center gap-2 text-sm font-extrabold">
          <Megaphone className="h-4 w-4 text-sunshine" />
          <span>크는나무 알림</span>
        </div>
        <button
          onClick={() => setOpen(false)}
          className="rounded-full p-1 text-white/80 hover:bg-white/15"
          aria-label="닫기"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="p-5">
        <h3 className="text-base font-extrabold text-forest-dark">
          {settings.popupTitle}
        </h3>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-earth/85">
          {settings.popupContent}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-forest/10 pt-3">
          <button
            onClick={hideToday}
            className="text-xs font-semibold text-muted hover:text-earth"
          >
            오늘 하루 보지 않기
          </button>
          <Link
            href="/community/admission"
            onClick={() => setOpen(false)}
            className="rounded-xl bg-sage px-3.5 py-1.5 text-xs font-extrabold text-forest-dark hover:bg-sprout/25"
          >
            입학상담 가기
          </Link>
        </div>
      </div>
    </div>
  );
}
