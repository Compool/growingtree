"use client";

import React from "react";
import Link from "next/link";
import { Clock, Lock, ShieldCheck } from "lucide-react";
import { useApp } from "./AppProvider";

export function PrivateMediaGate({ title }: { title: string }) {
  const { user } = useApp();
  const isPending = user && user.approvalStatus === "pending";

  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <div className="card-storybook p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage text-forest">
          {isPending ? <Clock className="h-8 w-8 text-apricot" /> : <Lock className="h-8 w-8" />}
        </div>

        <h2 className="mt-5 text-2xl font-extrabold text-forest-dark">
          {isPending
            ? "학부모 가입 승인 대기 중입니다"
            : `${title}은(는) 승인된 학부모·교직원 전용입니다`}
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          {isPending
            ? `${user.fullName}님의 가입 신청이 접수되었습니다. 원장님이 재원 명부 확인 후 승인하시면 즉시 사진첩과 동영상을 열람하실 수 있습니다.`
            : "크는나무 어린이집은 영유아의 초상권과 개인정보 보호를 위해 원아 활동 사진 및 동영상을 승인된 재원 학부모님과 교직원에게만 안전하게 공개합니다."}
        </p>

        <div className="mt-5 rounded-2xl bg-sand p-4 text-left text-xs leading-relaxed text-earth">
          <div className="flex items-center gap-1.5 font-extrabold text-forest-dark">
            <ShieldCheck className="h-4 w-4 text-forest" />
            이용 안내
          </div>
          <p className="mt-1">
            재원 학부모님께서는 로그인 또는 회원가입 후 원장님 승인을 거쳐 이용하실 수 있으며, 원장·교직원 및 권한별 화면 확인은 로그인 화면의 <strong>관리자</strong> 버튼에서 비밀번호 인증 후 이용 가능합니다.
          </p>
        </div>

        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/auth"
            className="btn-forest rounded-xl px-6 py-3 text-sm font-bold shadow-sm"
          >
            {isPending ? "다른 계정으로 로그인" : "로그인 / 회원가입"}
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-forest/20 bg-white px-5 py-3 text-sm font-bold text-forest-dark hover:bg-sage"
          >
            홈으로
          </Link>
        </div>
      </div>
    </div>
  );
}
