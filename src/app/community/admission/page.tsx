"use client";

import React, { useState } from "react";
import { CheckCircle2, ClipboardList, PhoneCall, Send } from "lucide-react";
import { SubpageBanner } from "@/components/SubpageBanner";
import { useApp } from "@/components/AppProvider";

export default function AdmissionPage() {
  const { settings } = useApp();
  const [parentName, setParentName] = useState("");
  const [phone, setPhone] = useState("");
  const [childAge, setChildAge] = useState("만 2세 (잎새반)");
  const [desiredDate, setDesiredDate] = useState("2027-03-02");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parentName, phone, childAge, desiredDate, message }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "신청 접수에 실패했습니다.");
      return;
    }
    setSubmitted(true);
    setParentName("");
    setPhone("");
    setMessage("");
  };

  return (
    <div>
      <SubpageBanner
        category="소통 & 자료실"
        title="입학 안내 및 상담 신청"
        subtitle="크는나무 어린이집과 함께할 소중한 새싹들을 기다립니다."
      />

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-5">
        {/* Admission Info */}
        <div className="space-y-5 lg:col-span-2">
          <div className="card-storybook p-6">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-forest-dark">
              <ClipboardList className="h-5 w-5 text-forest" />
              입학 절차 안내
            </h2>
            <ol className="mt-4 space-y-3 text-sm text-earth">
              <li className="rounded-xl bg-cream p-3">
                <strong className="text-forest">1단계 · 임신육아종합포털(아이사랑) 입소대기</strong>
                <p className="mt-0.5 text-xs text-muted">온라인 대기 신청 및 우선순위 확인</p>
              </li>
              <li className="rounded-xl bg-cream p-3">
                <strong className="text-forest">2단계 · 방문 상담 및 원내 투어</strong>
                <p className="mt-0.5 text-xs text-muted">보육철학 안내, 교실·급식실·텃밭 둘러보기</p>
              </li>
              <li className="rounded-xl bg-cream p-3">
                <strong className="text-forest">3단계 · 입학 서류 제출 &amp; 적응 프로그램</strong>
                <p className="mt-0.5 text-xs text-muted">입학원서·예방접종증명서 제출 후 2주간 부모 동반 적응</p>
              </li>
            </ol>
          </div>

          <div className="card-storybook bg-sage p-6">
            <div className="flex items-center gap-2 text-base font-extrabold text-forest-dark">
              <PhoneCall className="h-5 w-5 text-forest" />
              전화 상담 안내
            </div>
            <p className="mt-2 text-2xl font-extrabold text-forest">
              {settings?.phone || "02-2699-9424"}
            </p>
            <p className="mt-1 text-xs text-muted">
              상담 가능 시간: 평일 10:00 ~ 17:00 (점심시간 12:00~13:00 제외)
            </p>
          </div>
        </div>

        {/* Online Form */}
        <div className="card-storybook p-6 sm:p-8 lg:col-span-3">
          <h2 className="text-xl font-extrabold text-forest-dark">온라인 입학상담 신청</h2>
          <p className="mt-1 text-sm text-muted">
            남겨주신 상담 신청은 원장님과 담당 교사만 안전하게 확인 후 개별 연락드립니다.
          </p>

          {submitted ? (
            <div className="mt-6 rounded-2xl bg-sage p-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-forest" />
              <h3 className="mt-3 text-lg font-extrabold text-forest-dark">
                입학상담 신청이 접수되었습니다!
              </h3>
              <p className="mt-1.5 text-sm text-muted">
                확인 후 입력하신 연락처로 빠르게 안내드리겠습니다.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="btn-forest mt-5 rounded-xl px-5 py-2.5 text-sm font-bold"
              >
                추가 상담 남기기
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-forest-dark">보호자 성함 *</label>
                  <input
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="예: 김하늘 어머님"
                    required
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-forest-dark">연락처 *</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010-0000-0000"
                    required
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-forest-dark">원아 연령 / 희망 반</label>
                  <select
                    value={childAge}
                    onChange={(e) => setChildAge(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-4 py-2.5 text-sm"
                  >
                    <option>만 0~1세 (새싹반)</option>
                    <option>만 2세 (잎새반)</option>
                    <option>만 3세 (줄기반)</option>
                    <option>만 4~5세 (열매반)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-forest-dark">입소 희망 시기</label>
                  <input
                    type="date"
                    value={desiredDate}
                    onChange={(e) => setDesiredDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-forest-dark">상담 문의 내용 *</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  required
                  placeholder="방문 희망 시간, 아이 알레르기/특이사항, 궁금한 점 등을 자유롭게 작성해 주세요."
                  className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-4 py-3 text-sm"
                />
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-forest inline-flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold shadow-sm"
              >
                <Send className="h-4 w-4" /> 입학상담 신청하기
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
