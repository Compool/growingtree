"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  KeyRound,
  Lock,
  LogIn,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { SubpageBanner } from "@/components/SubpageBanner";
import { useApp } from "@/components/AppProvider";

type AuthStep = "auth" | "admin_password" | "role_select";

const ROLE_ACCOUNTS = [
  {
    label: "원장 (최고관리자)",
    email: "admin@growingtree.kr",
    desc: "회원 승인 · 사진/영상/자료 업로드 · 사이트 설정",
    badge: "원장 · ADMIN",
    badgeClass: "bg-forest text-white",
  },
  {
    label: "교사 (이초록 선생님)",
    email: "teacher@growingtree.kr",
    desc: "사진첩 다중 업로드 · 동영상 · 식단표 · 답글",
    badge: "교사 · TEACHER",
    badgeClass: "bg-sprout text-white",
  },
  {
    label: "승인 학부모 (박하늘 어머님)",
    email: "parent@growingtree.kr",
    desc: "사진첩 · 동영상 열람 · 댓글 · 좋아요",
    badge: "승인 학부모",
    badgeClass: "bg-sage text-forest-dark",
  },
  {
    label: "승인 대기 학부모 (최민지 어머님)",
    email: "pending@growingtree.kr",
    desc: "사진첩 차단(승인 대기) 상태 확인",
    badge: "승인 대기",
    badgeClass: "bg-amber-100 text-amber-800",
  },
];

export default function AuthPage() {
  const router = useRouter();
  const { classes, refresh } = useApp();

  const [step, setStep] = useState<AuthStep>("auth");
  const [tab, setTab] = useState<"login" | "register">("login");

  // Regular login/register states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [childName, setChildName] = useState("");
  const [classId, setClassId] = useState("cls-sprout");
  const [phone, setPhone] = useState("");
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);

  // Admin gate states
  const [adminPassword, setAdminPassword] = useState("");
  const [verifiedAdminPassword, setVerifiedAdminPassword] = useState("");

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const performLogin = async (targetEmail: string, targetPass: string) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          email: targetEmail,
          password: targetPass,
        }),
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

  const handleVerifyAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_admin_gate",
          password: adminPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "관리자 비밀번호가 올바르지 않습니다.");
        return;
      }
      setVerifiedAdminPassword(adminPassword);
      setAdminPassword("");
      setStep("role_select");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <SubpageBanner
        category="학부모 · 교직원 인증"
        title={
          step === "admin_password"
            ? "관리자 비밀번호 확인"
            : step === "role_select"
            ? "권한별 화면 선택"
            : "로그인 및 회원가입"
        }
        subtitle={
          step === "admin_password"
            ? "관리자 비밀번호를 입력하시면 권한별 화면으로 이동합니다."
            : step === "role_select"
            ? "확인하실 권한(원장 · 교사 · 승인 학부모 · 승인 대기)을 선택해 주세요."
            : "재원 학부모님은 가입 후 원장님 승인을 거쳐 사진첩과 동영상을 안전하게 열람할 수 있습니다."
        }
      />

      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        {/* STEP 1: Regular Parent Login / Register + '관리자' Button */}
        {step === "auth" && (
          <div className="card-storybook p-6 sm:p-8">
            <div className="flex gap-2 rounded-2xl bg-sage p-1.5">
              <button
                type="button"
                onClick={() => {
                  setTab("login");
                  setError("");
                }}
                className={`flex-1 rounded-xl py-2.5 text-sm font-extrabold transition ${
                  tab === "login"
                    ? "bg-white text-forest-dark shadow-xs"
                    : "text-muted"
                }`}
              >
                <LogIn className="mr-1.5 inline h-4 w-4" /> 로그인
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("register");
                  setError("");
                }}
                className={`flex-1 rounded-xl py-2.5 text-sm font-extrabold transition ${
                  tab === "register"
                    ? "bg-white text-forest-dark shadow-xs"
                    : "text-muted"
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

            {/* Administrator Entry Button */}
            <div className="mt-6 border-t border-forest/10 pt-5">
              <div className="flex flex-col items-center justify-between gap-3 rounded-2xl bg-sage/70 p-4 sm:flex-row">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-forest shadow-xs">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-forest-dark">
                      관리자 · 권한별 화면 접속
                    </div>
                    <div className="text-xs text-muted">
                      관리자 비밀번호 인증 후 권한별 화면을 선택할 수 있습니다.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setAdminPassword("");
                    setStep("admin_password");
                  }}
                  className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-forest-dark px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-forest sm:w-auto"
                >
                  <ShieldCheck className="h-4 w-4" />
                  관리자
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Admin Password Gate */}
        {step === "admin_password" && (
          <div className="card-storybook mx-auto max-w-md p-6 sm:p-8">
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep("auth");
              }}
              className="inline-flex items-center gap-1 text-xs font-bold text-muted hover:text-forest-dark"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> 로그인 화면으로 돌아가기
            </button>

            <div className="mt-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sage text-forest">
                <Lock className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-xl font-extrabold text-forest-dark">
                관리자 비밀번호 입력
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                인증이 완료되면 권한별 화면(원장 · 교사 · 승인 학부모 · 승인 대기)이 표시됩니다.
              </p>
            </div>

            <form onSubmit={handleVerifyAdminPassword} className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-forest-dark">관리자 비밀번호</label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="비밀번호를 입력하세요"
                  required
                  autoFocus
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
                disabled={busy}
                className="btn-forest w-full rounded-xl py-3 text-sm font-bold disabled:opacity-50"
              >
                {busy ? "비밀번호 확인 중..." : "확인"}
              </button>
            </form>
          </div>
        )}

        {/* STEP 3: Role-Based Screen Selection (Unlocked after Admin Password) */}
        {step === "role_select" && (
          <div className="card-storybook p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-forest/10 pb-4">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-sage px-3 py-1 text-xs font-extrabold text-forest">
                  <ShieldCheck className="h-3.5 w-3.5" /> 관리자 인증 완료
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-forest-dark">
                  권한별 화면 선택
                </h2>
                <p className="mt-1 text-xs text-muted">
                  원하시는 권한을 선택하시면 해당 권한 계정으로 즉시 로그인하여 화면을 확인하실 수 있습니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setVerifiedAdminPassword("");
                  setError("");
                  setStep("auth");
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-forest/20 px-3.5 py-2 text-xs font-bold text-muted hover:bg-sage hover:text-forest-dark"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> 로그인 화면으로
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600">
                {error}
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {ROLE_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={busy}
                  onClick={() => performLogin(acc.email, verifiedAdminPassword)}
                  className="flex flex-col justify-between rounded-2xl border border-forest/15 bg-cream p-5 text-left transition hover:-translate-y-0.5 hover:border-forest hover:bg-white hover:shadow-md disabled:opacity-50"
                >
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${acc.badgeClass}`}
                    >
                      {acc.badge}
                    </span>
                    <div className="mt-3 flex items-center gap-1.5 text-base font-extrabold text-forest-dark">
                      <KeyRound className="h-4 w-4 text-forest" />
                      {acc.label}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      {acc.desc}
                    </p>
                  </div>
                  <div className="mt-4 text-xs font-bold text-forest">
                    이 권한으로 접속하기 →
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-xl bg-sage/60 p-3.5 text-xs text-forest-dark">
              <ShieldCheck className="h-4 w-4 shrink-0 text-forest" />
              <span>
                가입 대기 계정을 원장(최고관리자) 화면에서 승인하면 즉시 사진첩과 동영상 열람이 허용됩니다.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
