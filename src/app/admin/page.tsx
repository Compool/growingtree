"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  ClipboardList,
  Film,
  FolderOpen,
  Megaphone,
  Settings,
  ShieldAlert,
  Users,
  XCircle,
} from "lucide-react";
import { SubpageBanner } from "@/components/SubpageBanner";
import { useApp } from "@/components/AppProvider";
import type { AdmissionInquiry, PublicUser, SiteSettings } from "@/lib/types";

export default function AdminPage() {
  const { user, classes, settings, refresh } = useApp();
  const isStaff =
    Boolean(user && (user.role === "admin" || user.role === "teacher") && user.approvalStatus === "approved");
  const isAdmin = Boolean(user && user.role === "admin" && user.approvalStatus === "approved");

  const [tab, setTab] = useState<"users" | "inquiries" | "upload" | "settings">("users");
  const [usersList, setUsersList] = useState<PublicUser[]>([]);
  const [inquiries, setInquiries] = useState<AdmissionInquiry[]>([]);
  const [formSettings, setFormSettings] = useState<SiteSettings | null>(null);
  const [savedMsg, setSavedMsg] = useState("");

  const loadAdminData = useCallback(async () => {
    if (!isStaff) return;
    const inqRes = await fetch("/api/inquiries", { cache: "no-store" });
    if (inqRes.ok) {
      const data = await inqRes.json();
      setInquiries(data.inquiries || []);
    }
    if (isAdmin) {
      const uRes = await fetch("/api/admin/users", { cache: "no-store" });
      if (uRes.ok) {
        const uData = await uRes.json();
        setUsersList(uData.users || []);
      }
    }
  }, [isStaff, isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  useEffect(() => {
    if (settings) setFormSettings(settings);
  }, [settings]);

  const updateUserStatus = async (
    userId: string,
    payload: { approvalStatus?: string; classId?: string; role?: string }
  ) => {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...payload }),
    });
    await loadAdminData();
  };

  const updateInquiryStatus = async (
    id: string,
    status: "new" | "contacted" | "completed"
  ) => {
    await fetch("/api/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await loadAdminData();
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSettings) return;
    setSavedMsg("");
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formSettings),
    });
    if (res.ok) {
      await refresh();
      setSavedMsg("어린이집 기본 정보 및 팝업 설정이 저장되었습니다.");
    }
  };

  if (!isStaff) {
    return (
      <div>
        <SubpageBanner
          category="관리자 CMS"
          title="원장 · 교사 전용 관리 페이지"
          subtitle="권한이 확인된 원장님과 교직원만 접근할 수 있습니다."
        />
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <div className="card-storybook p-8">
            <ShieldAlert className="mx-auto h-12 w-12 text-apricot" />
            <h2 className="mt-4 text-xl font-extrabold text-forest-dark">
              관리자 로그인이 필요합니다
            </h2>
            <p className="mt-2 text-sm text-muted">
              로그인 페이지의 [관리자] 버튼에서 비밀번호 인증 후 원장 또는 교사 권한으로 로그인해 주세요.
            </p>
            <Link
              href="/auth"
              className="btn-forest mt-6 inline-block rounded-xl px-6 py-3 text-sm font-bold"
            >
              로그인 페이지로 이동
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = usersList.filter((u) => u.approvalStatus === "pending").length;
  const newInquiryCount = inquiries.filter((i) => i.status === "new").length;

  return (
    <div>
      <SubpageBanner
        category="Admin CMS"
        title="크는나무 관리자 대시보드"
        subtitle="학부모 가입 승인, 사진·동영상·자료실 관리, 입학상담 및 원내 설정을 한곳에서 관리합니다."
      />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* KPI Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card-storybook p-5">
            <div className="text-xs font-bold text-muted">승인 대기 학부모</div>
            <div className="mt-1 text-3xl font-extrabold text-apricot">{pendingCount}명</div>
          </div>
          <div className="card-storybook p-5">
            <div className="text-xs font-bold text-muted">전체 등록 회원</div>
            <div className="mt-1 text-3xl font-extrabold text-forest-dark">{usersList.length}명</div>
          </div>
          <div className="card-storybook p-5">
            <div className="text-xs font-bold text-muted">신규 입학상담 문의</div>
            <div className="mt-1 text-3xl font-extrabold text-forest">{newInquiryCount}건</div>
          </div>
          <div className="card-storybook p-5">
            <div className="text-xs font-bold text-muted">현재 로그인 권한</div>
            <div className="mt-1 text-lg font-extrabold text-forest-dark">
              {user?.fullName} ({isAdmin ? "원장" : "교사"})
            </div>
          </div>
        </div>

        {/* Admin Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          {isAdmin && (
            <button
              onClick={() => setTab("users")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold ${
                tab === "users" ? "bg-forest text-white" : "border border-forest/15 bg-white text-earth"
              }`}
            >
              <Users className="h-4 w-4" /> 회원 승인 관리 ({pendingCount})
            </button>
          )}
          <button
            onClick={() => setTab("inquiries")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold ${
              tab === "inquiries" ? "bg-forest text-white" : "border border-forest/15 bg-white text-earth"
            }`}
          >
            <ClipboardList className="h-4 w-4" /> 입학상담 관리 ({newInquiryCount})
          </button>
          <button
            onClick={() => setTab("upload")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold ${
              tab === "upload" ? "bg-forest text-white" : "border border-forest/15 bg-white text-earth"
            }`}
          >
            <Camera className="h-4 w-4" /> 빠른 자료 올리기 허브
          </button>
          {isAdmin && (
            <button
              onClick={() => setTab("settings")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-bold ${
                tab === "settings" ? "bg-forest text-white" : "border border-forest/15 bg-white text-earth"
              }`}
            >
              <Settings className="h-4 w-4" /> 어린이집 정보 · 팝업 설정
            </button>
          )}
        </div>

        {/* TAB 1: User Approval Management */}
        {tab === "users" && isAdmin && (
          <div className="card-storybook mt-6 overflow-x-auto p-6">
            <h2 className="text-lg font-extrabold text-forest-dark">
              학부모 · 교직원 회원 승인 및 반 배정
            </h2>
            <p className="mt-1 text-xs text-muted">
              승인 완료(approved)된 학부모만 사진첩 및 동영상 갤러리에 접근할 수 있습니다.
            </p>
            <table className="mt-4 w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-forest/15 text-xs text-muted">
                  <th className="py-3">이름 / 이메일</th>
                  <th className="py-3">역할</th>
                  <th className="py-3">원아 / 반 배정</th>
                  <th className="py-3">승인 상태</th>
                  <th className="py-3 text-right">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {usersList.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3.5">
                      <div className="font-bold text-earth">{u.fullName}</div>
                      <div className="text-xs text-muted">{u.email}</div>
                    </td>
                    <td className="py-3.5">
                      <span className="rounded-full bg-sage px-2.5 py-0.5 text-xs font-bold text-forest-dark">
                        {u.role === "admin" ? "원장" : u.role === "teacher" ? "교사" : "학부모"}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <div className="text-xs font-semibold text-earth">
                        {u.childName ? `원아: ${u.childName}` : "-"}
                      </div>
                      <select
                        value={u.classId || ""}
                        onChange={(e) => updateUserStatus(u.id, { classId: e.target.value })}
                        className="mt-1 rounded-lg border border-forest/20 bg-cream px-2 py-1 text-xs"
                      >
                        <option value="">미배정</option>
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${
                          u.approvalStatus === "approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : u.approvalStatus === "pending"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {u.approvalStatus === "approved"
                          ? "승인완료"
                          : u.approvalStatus === "pending"
                          ? "승인대기"
                          : "반려됨"}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      {u.role !== "admin" && (
                        <div className="inline-flex gap-1.5">
                          {u.approvalStatus !== "approved" && (
                            <button
                              onClick={() =>
                                updateUserStatus(u.id, { approvalStatus: "approved" })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-forest px-3 py-1.5 text-xs font-bold text-white hover:bg-forest-dark"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> 승인
                            </button>
                          )}
                          {u.approvalStatus !== "rejected" && (
                            <button
                              onClick={() =>
                                updateUserStatus(u.id, { approvalStatus: "rejected" })
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                            >
                              <XCircle className="h-3.5 w-3.5" /> 중지
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: Admission Inquiries */}
        {tab === "inquiries" && (
          <div className="mt-6 space-y-4">
            {inquiries.length === 0 ? (
              <div className="card-storybook p-10 text-center text-sm text-muted">
                접수된 입학상담 문의가 없습니다.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="card-storybook p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-base font-extrabold text-forest-dark">
                        {inq.parentName}
                      </span>
                      <span className="ml-2 text-xs font-bold text-forest">{inq.phone}</span>
                      <span className="ml-2 text-xs text-muted">
                        · {inq.childAge} · 희망일 {inq.desiredDate || "미정"}
                      </span>
                    </div>
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        updateInquiryStatus(
                          inq.id,
                          e.target.value as "new" | "contacted" | "completed"
                        )
                      }
                      className="rounded-xl border border-forest/20 bg-sage px-3 py-1.5 text-xs font-bold text-forest-dark"
                    >
                      <option value="new">신규 접수</option>
                      <option value="contacted">연락 완료</option>
                      <option value="completed">상담 종료</option>
                    </select>
                  </div>
                  <p className="mt-3 rounded-xl bg-cream p-3.5 text-sm text-earth">
                    {inq.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: Quick Upload Hub */}
        {tab === "upload" && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/albums" className="card-storybook p-6 transition hover:-translate-y-1">
              <Camera className="h-8 w-8 text-forest" />
              <h3 className="mt-3 text-base font-extrabold text-forest-dark">사진첩 올리기</h3>
              <p className="mt-1 text-xs text-muted">최대 50장 다중 선택 · 자동 WebP 압축</p>
            </Link>
            <Link href="/videos" className="card-storybook p-6 transition hover:-translate-y-1">
              <Film className="h-8 w-8 text-apricot" />
              <h3 className="mt-3 text-base font-extrabold text-forest-dark">동영상 올리기</h3>
              <p className="mt-1 text-xs text-muted">MP4/MOV 직접 업로드 또는 YouTube 연동</p>
            </Link>
            <Link href="/community/resources" className="card-storybook p-6 transition hover:-translate-y-1">
              <FolderOpen className="h-8 w-8 text-amber-600" />
              <h3 className="mt-3 text-base font-extrabold text-forest-dark">자료실 파일 등록</h3>
              <p className="mt-1 text-xs text-muted">HWP · HWPX · PDF · Office 서식 업로드</p>
            </Link>
            <Link href="/news?tab=meals" className="card-storybook p-6 transition hover:-translate-y-1">
              <Megaphone className="h-8 w-8 text-teal-700" />
              <h3 className="mt-3 text-base font-extrabold text-forest-dark">공지 · 식단 · 일정</h3>
              <p className="mt-1 text-xs text-muted">공지사항, 가정통신문, 식단표, 행사 등록</p>
            </Link>
          </div>
        )}

        {/* TAB 4: Site Settings */}
        {tab === "settings" && isAdmin && formSettings && (
          <form onSubmit={saveSettings} className="card-storybook mt-6 space-y-5 p-6 sm:p-8">
            <h2 className="text-lg font-extrabold text-forest-dark">
              어린이집 기본 정보 및 팝업 공지 설정
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-muted">어린이집 이름</label>
                <input
                  value={formSettings.daycareName}
                  onChange={(e) =>
                    setFormSettings({ ...formSettings, daycareName: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted">원장님 성함</label>
                <input
                  value={formSettings.directorName}
                  onChange={(e) =>
                    setFormSettings({ ...formSettings, directorName: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted">전화번호</label>
                <input
                  value={formSettings.phone}
                  onChange={(e) =>
                    setFormSettings({ ...formSettings, phone: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-muted">운영시간</label>
                <input
                  value={formSettings.operatingHours}
                  onChange={(e) =>
                    setFormSettings({ ...formSettings, operatingHours: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-muted">주소</label>
                <input
                  value={formSettings.address}
                  onChange={(e) =>
                    setFormSettings({ ...formSettings, address: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-muted">원장님 인사말</label>
                <textarea
                  rows={4}
                  value={formSettings.directorGreeting}
                  onChange={(e) =>
                    setFormSettings({ ...formSettings, directorGreeting: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-forest/20 bg-cream px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-sage/60 p-5 space-y-3">
              <label className="flex items-center gap-2 text-sm font-extrabold text-forest-dark">
                <input
                  type="checkbox"
                  checked={formSettings.popupEnabled}
                  onChange={(e) =>
                    setFormSettings({ ...formSettings, popupEnabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-forest"
                />
                메인 팝업 공지 활성화
              </label>
              <input
                value={formSettings.popupTitle}
                onChange={(e) =>
                  setFormSettings({ ...formSettings, popupTitle: e.target.value })
                }
                placeholder="팝업 제목"
                className="w-full rounded-xl border border-forest/20 bg-white px-3.5 py-2 text-sm"
              />
              <textarea
                rows={3}
                value={formSettings.popupContent}
                onChange={(e) =>
                  setFormSettings({ ...formSettings, popupContent: e.target.value })
                }
                placeholder="팝업 내용"
                className="w-full rounded-xl border border-forest/20 bg-white px-3.5 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-xs font-bold text-earth">
                <input
                  type="checkbox"
                  checked={formSettings.guestbookRequireApproval}
                  onChange={(e) =>
                    setFormSettings({
                      ...formSettings,
                      guestbookRequireApproval: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-forest"
                />
                방명록 스팸 방지: 관리자 사전 승인 후 공개 모드 사용
              </label>
            </div>

            {savedMsg && (
              <div className="rounded-xl bg-sage px-4 py-2.5 text-xs font-bold text-forest-dark">
                {savedMsg}
              </div>
            )}

            <button type="submit" className="btn-forest rounded-xl px-6 py-3 text-sm font-bold">
              설정 저장하기
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
