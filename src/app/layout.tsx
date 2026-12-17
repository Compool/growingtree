import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PopupNotice } from "@/components/PopupNotice";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { PwaManager } from "@/components/PwaManager";

export const metadata: Metadata = {
  title: "크는나무 어린이집 — 햇살 아래 스스로 자라는 자연 친화 보육공간",
  description:
    "크는나무 어린이집 공식 홈페이지입니다. 자연·숲 보육 프로그램, 이달의 식단표, 행사 일정, 학부모 전용 사진첩·동영상, 방명록 및 자료실을 제공합니다.",
  manifest: "/manifest.json",
  applicationName: "크는나무 어린이집",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "크는나무",
  },
  formatDetection: {
    telephone: true,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/img/logo-symbol.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#4A7C59",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/moonspam/NanumSquareRound/nanumsquareround.css"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <AppProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileBottomNav />
          <PwaManager />
          <PopupNotice />
        </AppProvider>
      </body>
    </html>
  );
}
