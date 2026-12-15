"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, LogIn, ShieldCheck, Sparkles, UserPlus } from "lucide-react";
import { SubpageBanner } from "@/components/SubpageBanner";
import { useApp } from "@/components/AppProvider";

const DEMO_ACCOUNTS = [
  {
    label: "원장 (최고관리자)",
    email: "admin@growingtree.kr",
    desc: "회원 승인 · 사진/영상/자료 업로드 · 사이트 설정",
    badge: "ADMIN",
  },
  {
    label: "교사 (이초록 선생님)",
    email: "teacher@growingtree.kr",
    desc: "사진첩 다중 업로드 · 동영상 · 식단표 · 답글",
    badge: "TEACHER",
  },
  {
    label: "승인 학부모 (박하늘 어머님)",
    email: "parent@growingtree.kr",
    desc: "사진첩 · 동영상 열람 · 댓글 · 좋아요",
    badge: "PARENT",
  },
  {
    label: "승인 대기 학부모 (최민지 어머님)",
    email: "pending@growingtree.kr",
    desc: "사진첩 차단(승인 대기) 상태 테스트용",
    badge: "PENDING",
  },
];

export default function AuthPage() {
  const router = useRouter();
  const { classes, refresh } = useApp();
  const [tab, setTab] = useState<"login" | "register">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [childName, setChildName] = useState("");
  const [classId, setClassId] = useState("cls-sprout");
  const [phone, setPhone] = useState("");
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const performLogin = async (targetEmail: string, targetPass: string) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email: targetEmail, password: targetPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "로그인에 실패했습니다.");
        return;
      }
      await refresh();
      if (data.user?.role === "admin") router.push("/admin");
      else router.push("/albums");
    } finally {
      setBusy(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          email,
          password,
          fullName,
          childName,
          classId,
          phone,
          agreedPrivacy,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "회원가입에 실패했습니다.");
        return;
      }
      await refresh();
      router.push("/albums");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <SubpageBanner
        category="학부모 · 교직원 인증"
        title="로그인 및 회원가입"
        subtitle="재원 학부모님은 가입 후 원장님 승인을 거쳐 사진첩과 동영상을 안전하게 열람할 수 있습니다."
      />

      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-5">
        {/* Login / Register Card */}
        <div className="card-storybook p-6 sm:p-8 lg:col-span-3">
          <div className="flex gap-2 rounded-2xl bg-sage p-1.5">
            <button
              onClick={() => {
                setTab("login");
                setError("");
              }}
              className={`flex-1 rounded-xl py-2.5 text-sm font-extrabold transition ${
                tab === "login" ? "bg-white text-forest-dark shadow-xs" : "text-muted"
              }`}
            >
              <LogIn className="mr-1.5 inline h-4 w-4" /> 로그인
            </button>
            <button
              onClick={() => {
                setTab("register");
                setError("");
              }}
              className={`flex-1 rounded-xl py-2.5 text-sm font-extrabold transition ${
                tab === "register" ? "bg-white text-forest-dark shadow-xs" : "text-muted"
              }`}
            >
              <UserPlus className="mr-1.5 inline h-4 w-4" /> 학부모 회원가입
            </button>
          </div>

          {tab === "login" ? (
            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-forest-dark">이메일</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@growingtree.kr"
                  required
                  className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-forest-dark">비밀번호</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="비밀번호 입력"
                  required
                  className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-4 py-2.5 text-sm"
                />
              </div>
              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={busy}
                className="btn-forest w-full rounded-xl py-3 text-sm font-bold disabled:opacity-50"
              >
                {busy ? "확인 중..." : "로그인"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-forest-dark">보호자 성함 *</label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="예: 홍길동 어머님"
                    required
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-forest-dark">원아 이름 *</label>
                  <input
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="예: 홍사랑"
                    required
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-forest-dark">소속 반</label>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.ageGroup})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-forest-dark">연락처</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="010-0000-0000"
                    className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-forest-dark">이메일 *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="parent@example.com"
                  required
                  className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-forest-dark">비밀번호 (6자 이상) *</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2.5 text-sm"
                />
              </div>

              <label className="flex items-start gap-2 rounded-xl bg-sand p-3 text-xs leading-relaxed text-earth">
                <input
                  type="checkbox"
                  checked={agreedPrivacy}
                  onChange={(e) => setAgreedPrivacy(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-forest"
                />
                <span>
                  [필수] 개인정보 수집·이용 및 영유아 초상권 보호 규정에 동의하며, 원아 사진·동영상의 무단 외부 유출을 금지함을 확인합니다.
                </span>
              </label>

              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="btn-forest w-full rounded-xl py-3 text-sm font-bold disabled:opacity-50"
              >
                {busy ? "가입 신청 중..." : "가입 신청 (원장님 승인 후 열람 가능)"}
              </button>
            </form>
          )}
        </div>

        {/* One-Click Demo Accounts Panel */}
        <div className="card-storybook bg-sage/65 p-6 lg:col-span-2">
          <div className="flex items-center gap-2 text-base font-extrabold text-forest-dark">
            <Sparkles className="h-5 w-5 text-forest" />
            원클릭 데모 계정 체험
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            권한별 화면(원장·교사·승인 학부모·승인 대기)을 바로 전환해 테스트할 수 있습니다. (공통 비밀번호: <code className="rounded bg-white px-1.5 py-0.5 font-bold text-forest-dark">tree1234!</code>)
          </p>

          <div className="mt-4 space-y-2.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                disabled={busy}
                onClick={() => performLogin(acc.email, "tree1234!")}
                className="flex w-full items-start justify-between gap-2 rounded-2xl border border-forest/15 bg-white p-3.5 text-left transition hover:border-forest hover:bg-cream"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-extrabold text-forest-dark">
                    <KeyRound className="h-3.5 w-3.5 text-forest" />
                    {acc.label}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted">{acc.desc}</div>
                </div>
                <span className="shrink-0 rounded-full bg-sage px-2 py-0.5 text-[10px] font-extrabold text-forest">
                  {acc.badge}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl bg-white/80 p-3 text-[11px] text-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-forest" />
            <span>가입 대기 계정을 원장 계정에서 승인하면 즉시 사진첩 접근이 허용됩니다.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
