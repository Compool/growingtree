"use client";

import React, { useEffect, useState } from "react";
import { Download, Share, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "kn_pwa_banner_dismiss_until";

export function PwaManager() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    // 1. Register Service Worker for PWA installability & offline fallback
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    // 2. Skip install banner if already inside standalone PWA or Capacitor native WebView
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    const isCapacitor = Boolean(
      (window as Window & { Capacitor?: { isNativePlatform?: () => boolean } })
        .Capacitor?.isNativePlatform?.()
    );
    if (isStandalone || isCapacitor) return;

    try {
      const until = Number(localStorage.getItem(DISMISS_KEY) || "0");
      if (Date.now() < until) return;
    } catch {
      // ignore storage errors
    }

    const ua = navigator.userAgent || "";
    const isIos = /iPad|iPhone|iPod/.test(ua);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);

    if (isIos && isSafari) {
      setShowIosGuide(true);
      setDismissed(false);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setDismissed(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(
        DISMISS_KEY,
        String(Date.now() + 7 * 24 * 60 * 60 * 1000)
      );
    } catch {
      // ignore
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setDismissed(true);
  };

  if (dismissed || (!deferredPrompt && !showIosGuide)) return null;

  return (
    <div className="fixed bottom-20 left-3 right-3 z-40 mx-auto max-w-md rounded-2xl border border-forest/20 bg-white p-3.5 shadow-xl lg:bottom-5 lg:left-5 lg:right-auto lg:w-96">
      <div className="flex items-start gap-3">
        <img
          src="/icons/icon-192.png"
          alt="크는나무 앱 아이콘"
          className="h-11 w-11 shrink-0 rounded-xl border border-forest/15"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 text-sm font-extrabold text-forest-dark">
            <Smartphone className="h-3.5 w-3.5 text-forest" />
            크는나무 어린이집 앱 설치
          </div>
          {deferredPrompt ? (
            <p className="mt-0.5 text-xs text-muted">
              홈 화면에 추가하면 사진첩과 식단표를 모바일 앱처럼 바로 열 수 있어요.
            </p>
          ) : (
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Safari 하단 <Share className="inline h-3 w-3 text-forest" />{" "}
              <strong>공유</strong> 버튼 → <strong>홈 화면에 추가</strong>를 눌러 앱으로 설치하세요.
            </p>
          )}
          {deferredPrompt && (
            <button
              type="button"
              onClick={handleInstall}
              className="btn-forest mt-2 inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-bold"
            >
              <Download className="h-3.5 w-3.5" /> 앱 바로 설치
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="닫기"
          className="rounded-full p-1 text-muted hover:bg-sage"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
