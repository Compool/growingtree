import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface SubpageBannerProps {
  category: string;
  title: string;
  subtitle: string;
}

export function SubpageBanner({ category, title, subtitle }: SubpageBannerProps) {
  return (
    <section className="relative overflow-hidden border-b border-forest/10">
      <div
        className="relative flex min-h-[200px] flex-col items-center justify-center bg-cover bg-center px-4 py-12 text-center sm:min-h-[230px]"
        style={{ backgroundImage: "url('/img/banner-subpage-nature.jpg')" }}
      >
        <div className="absolute inset-0 bg-cream/35" />
        <div className="relative z-10 max-w-2xl">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full bg-white/85 px-3.5 py-1 text-xs font-bold text-forest shadow-xs">
            <Link href="/" className="hover:underline">
              홈
            </Link>
            <ChevronRight className="h-3 w-3 opacity-60" />
            <span>{category}</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-forest-dark sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2.5 text-sm font-medium text-earth/80 sm:text-base">
            {subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
