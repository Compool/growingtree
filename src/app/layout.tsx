import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PopupNotice } from "@/components/PopupNotice";

export const metadata: Metadata = {
  title: "크는나무 어린이집 — 햇살 아래 스스로 자라는 자연 친화 보육공간",
  description:
    "크는나무 어린이집 공식 홈페이지입니다. 자연·숲 보육 프로그램, 이달의 식단표, 행사 일정, 학부모 전용 사진첩·동영상, 방명록 및 자료실을 제공합니다.",
  icons: {
    icon: "/img/logo-symbol.svg",
  },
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
          <PopupNotice />
        </AppProvider>
      </body>
    </html>
  );
}
