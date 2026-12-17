"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone, Shield, X } from "lucide-react";
import { useApp } from "./AppProvider";

export function Footer() {
  const { settings } = useApp();
  const [policyModal, setPolicyModal] = useState<"privacy" | "cctv" | null>(null);

  return (
    <div className="mt-16">
      {/* Organic Green Hills & Tree Silhouette Top Border */}
      <div className="w-full overflow-hidden leading-none">
        <img
          src="/img/divider-footer-hills.svg"
          alt=""
          className="h-20 w-full object-cover sm:h-28"
        />
      </div>

      <footer className="bg-forest-dark text-cream/90">
        <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:pb-12">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <img
                src="/img/logo-white.svg"
                alt="크는나무 어린이집"
                className="h-12 w-auto"
              />
              <p className="mt-3 text-sm leading-relaxed text-cream/75">
                {settings?.slogan || "햇살 아래 스스로 자라는 자연 친화 보육공간"}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => setPolicyModal("privacy")}
                  className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-cream/90 hover:bg-white/10"
                >
                  <Shield className="h-3 w-3 text-sunshine" />
                  개인정보처리방침
                </button>
                <button
                  onClick={() => setPolicyModal("cctv")}
                  className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-cream/90 hover:bg-white/10"
                >
                  영상정보처리기기 운영방침
                </button>
              </div>
            </div>

            <div className="space-y-2.5 text-sm text-cream/80">
              <h4 className="font-display text-base font-bold text-sunshine">
                어린이집 안내
              </h4>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sprout" />
                <span>{settings?.address || "서울특별시 강서구 가로공원로84길 42 (화곡동)"}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-sprout" />
                <span>{settings?.phone || "02-2699-9424"}</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-sprout" />
                <span>{settings?.operatingHours || "평일 07:30 ~ 19:30 (연장보육 19:30까지 운영)"}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-sprout" />
                <span>{settings?.email || "hello@growingtree.kr"}</span>
              </p>
            </div>

            <div className="space-y-2.5 text-sm">
              <h4 className="font-display text-base font-bold text-sunshine">
                빠른 바로가기
              </h4>
              <div className="grid grid-cols-2 gap-2 text-cream/80">
                <Link href="/about" className="hover:text-sunshine">어린이집 소개</Link>
                <Link href="/programs" className="hover:text-sunshine">보육 프로그램</Link>
                <Link href="/news?tab=meals" className="hover:text-sunshine">이달의 식단표</Link>
                <Link href="/news?tab=events" className="hover:text-sunshine">행사 일정</Link>
                <Link href="/albums" className="hover:text-sunshine">우리 아이 사진첩</Link>
                <Link href="/videos" className="hover:text-sunshine">동영상 갤러리</Link>
                <Link href="/community/guestbook" className="hover:text-sunshine">방명록</Link>
                <Link href="/community/resources" className="hover:text-sunshine">자료실</Link>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-white/15 pt-5 text-center text-xs text-cream/60 sm:flex sm:items-center sm:justify-between sm:text-left">
            <p>© {new Date().getFullYear()} {settings?.daycareName || "크는나무 어린이집"}. All rights reserved.</p>
            <p className="mt-1 sm:mt-0">
              원아의 사진·동영상은 승인된 학부모·교직원 전용으로 보호되며 무단 복제·배포를 금지합니다.
            </p>
          </div>
        </div>
      </footer>

      {policyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-forest/10 pb-3">
              <h3 className="text-lg font-extrabold text-forest-dark">
                {policyModal === "privacy"
                  ? "개인정보처리방침 및 영유아 초상권 보호"
                  : "영상정보처리기기(CCTV) 운영·관리 방침"}
              </h3>
              <button
                onClick={() => setPolicyModal(null)}
                className="rounded-full p-1 text-muted hover:bg-sage"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-earth">
              {policyModal === "privacy" ? (
                <>
                  <p>
                    크는나무 어린이집은 「개인정보 보호법」 및 영유아보육법에 따라 원아와 학부모님의 개인정보 및 초상권을 최우선으로 보호합니다.
                  </p>
                  <p>
                    1. <strong>수집 항목</strong>: 보호자 성명, 연락처, 이메일, 원아 이름 및 소속 반 정보<br />
                    2. <strong>접근 통제</strong>: 원아 사진첩·동영상은 원장의 가입 승인을 완료한 재원 학부모 및 교직원에게만 비공개 스토리지 권한으로 제공됩니다.<br />
                    3. <strong>메타데이터 제거</strong>: 업로드되는 모든 사진은 GPS 위치 등 EXIF 정보를 자동 제거한 뒤 저장됩니다.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    영유아보육법 제15조의4에 의거하여 아동 안전과 시설 보안을 위해 보육실, 유희실, 현관, 실외 놀이터에 영상정보처리기기를 설치·운영합니다.
                  </p>
                  <p>
                    • 보관 기간: 촬영일로부터 60일 이상 자동 보관 후 파기<br />
                    • 열람 절차: 보호자 본인 확인 후 원장 입회하에 법정 절차에 따라 열람 가능
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 text-right">
              <button
                onClick={() => setPolicyModal(null)}
                className="btn-forest rounded-xl px-5 py-2 text-sm font-bold"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
