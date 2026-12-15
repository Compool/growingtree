"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  KeyRound,
  Lock,
  MessageSquareHeart,
  Reply,
  Send,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { SubpageBanner } from "@/components/SubpageBanner";
import { useApp } from "@/components/AppProvider";

interface GuestbookItem {
  id: string;
  authorId?: string;
  authorName: string;
  content: string;
  isSecret: boolean;
  locked: boolean;
  isApproved: boolean;
  replyContent?: string;
  replyAuthor?: string;
  repliedAt?: string;
  createdAt: string;
  hasPassword: boolean;
}

export default function GuestbookPage() {
  const { user } = useApp();
  const [entries, setEntries] = useState<GuestbookItem[]>([]);
  const [isStaff, setIsStaff] = useState(false);

  // Create form
  const [authorName, setAuthorName] = useState("");
  const [password, setPassword] = useState("");
  const [content, setContent] = useState("");
  const [isSecret, setIsSecret] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [notice, setNotice] = useState("");

  // Unlock / Reply / Delete states
  const [unlockInputs, setUnlockInputs] = useState<Record<string, string>>({});
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const loadEntries = useCallback(async () => {
    const res = await fetch("/api/guestbook", { cache: "no-store" });
    const data = await res.json();
    setEntries(data.entries || []);
    setIsStaff(Boolean(data.isStaff));
  }, []);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice("");
    const res = await fetch("/api/guestbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: user ? user.fullName : authorName,
        password: user ? undefined : password,
        content,
        isSecret,
        honeypot,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "작성에 실패했습니다.");
      return;
    }
    setAuthorName("");
    setPassword("");
    setContent("");
    setIsSecret(false);
    setNotice(
      data.isApproved
        ? "방명록이 따뜻하게 등록되었습니다."
        : "방명록이 접수되었습니다. 관리자 확인 후 공개됩니다."
    );
    await loadEntries();
  };

  const handleUnlock = async (id: string) => {
    const pw = unlockInputs[id] || "";
    const res = await fetch("/api/guestbook", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "unlock", password: pw }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "비밀번호가 일치하지 않습니다.");
      return;
    }
    setEntries((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              locked: false,
              content: data.content,
              replyContent: data.replyContent,
              replyAuthor: data.replyAuthor,
              repliedAt: data.repliedAt,
            }
          : item
      )
    );
  };

  const handleReply = async (id: string) => {
    if (!replyText.trim()) return;
    await fetch("/api/guestbook", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "reply", replyContent: replyText }),
    });
    setReplyOpenId(null);
    setReplyText("");
    await loadEntries();
  };

  const handleDelete = async (entry: GuestbookItem) => {
    let pw = "";
    if (!isStaff && !(user && entry.authorId === user.id)) {
      pw = window.prompt("작성 시 입력한 비밀번호를 입력해 주세요.") || "";
      if (!pw) return;
    } else if (!confirm("이 방명록 글을 삭제하시겠습니까?")) {
      return;
    }

    const res = await fetch("/api/guestbook", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: entry.id, password: pw }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "삭제에 실패했습니다.");
      return;
    }
    await loadEntries();
  };

  return (
    <div>
      <SubpageBanner
        category="소통 & 자료실"
        title="크는나무 방명록"
        subtitle="재원 학부모님, 예비 학부모님, 졸업생 가족의 따뜻한 응원과 궁금한 이야기를 남겨주세요."
      />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {/* Write Form */}
        <form onSubmit={handleSubmit} className="card-storybook p-6">
          <div className="flex items-center gap-2 text-lg font-extrabold text-forest-dark">
            <MessageSquareHeart className="h-5 w-5 text-apricot" />
            방명록 남기기
          </div>

          {/* Invisible honeypot anti-spam field */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
          />

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {user ? (
              <div className="flex items-center gap-2 rounded-xl bg-sage px-4 py-2.5 text-sm font-bold text-forest-dark sm:col-span-2">
                <ShieldCheck className="h-4 w-4 text-forest" />
                작성자: {user.fullName} (로그인 연동)
              </div>
            ) : (
              <>
                <input
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="작성자 이름 / 닉네임 *"
                  required
                  className="rounded-xl border border-forest/20 bg-cream px-4 py-2.5 text-sm"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="비밀번호 4자리 이상 (수정·삭제·비밀글용) *"
                  required
                  minLength={4}
                  className="rounded-xl border border-forest/20 bg-cream px-4 py-2.5 text-sm"
                />
              </>
            )}
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="응원 메시지나 간단한 문의 내용을 자유롭게 남겨주세요."
            rows={4}
            required
            className="mt-3 w-full rounded-xl border border-forest/20 bg-cream px-4 py-3 text-sm"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-earth">
              <input
                type="checkbox"
                checked={isSecret}
                onChange={(e) => setIsSecret(e.target.checked)}
                className="h-4 w-4 accent-forest"
              />
              <Lock className="h-3.5 w-3.5 text-forest" />
              비밀글로 작성 (작성자와 원장·교사만 열람)
            </label>

            <button
              type="submit"
              className="btn-forest inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold"
            >
              <Send className="h-4 w-4" /> 등록하기
            </button>
          </div>

          {notice && (
            <div className="mt-3 rounded-xl bg-sage px-4 py-2.5 text-xs font-bold text-forest-dark">
              {notice}
            </div>
          )}
        </form>

        {/* Entries List */}
        <div className="mt-8 space-y-4">
          {entries.map((entry) => (
            <div key={entry.id} className="card-storybook p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-extrabold text-forest-dark">
                    {entry.authorName}
                  </span>
                  {entry.isSecret && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      <Lock className="h-3 w-3" /> 비밀글
                    </span>
                  )}
                  {!entry.isApproved && (
                    <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                      승인대기
                    </span>
                  )}
                  <span className="text-xs text-muted">
                    {entry.createdAt.slice(0, 10)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {isStaff && (
                    <button
                      onClick={() => {
                        setReplyOpenId(replyOpenId === entry.id ? null : entry.id);
                        setReplyText(entry.replyContent || "");
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-sage px-2.5 py-1 text-xs font-bold text-forest-dark hover:bg-sprout/30"
                    >
                      <Reply className="h-3.5 w-3.5" /> 답글
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(entry)}
                    className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600"
                    aria-label="삭제"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Content or Unlock UI */}
              {entry.locked ? (
                <div className="mt-3 rounded-2xl bg-sand p-4">
                  <p className="text-sm font-medium text-muted">{entry.content}</p>
                  {entry.hasPassword && (
                    <div className="mt-3 flex max-w-xs gap-2">
                      <input
                        type="password"
                        value={unlockInputs[entry.id] || ""}
                        onChange={(e) =>
                          setUnlockInputs((prev) => ({
                            ...prev,
                            [entry.id]: e.target.value,
                          }))
                        }
                        placeholder="비밀번호 입력 (샘플: 1234)"
                        className="flex-1 rounded-xl border border-forest/20 bg-white px-3 py-1.5 text-xs"
                      />
                      <button
                        onClick={() => handleUnlock(entry.id)}
                        className="btn-forest inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold"
                      >
                        <KeyRound className="h-3.5 w-3.5" /> 확인
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-earth">
                  {entry.content}
                </p>
              )}

              {/* Official Staff Reply */}
              {!entry.locked && entry.replyContent && (
                <div className="mt-4 rounded-2xl border-l-4 border-forest bg-sage/75 p-4 text-sm">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-forest-dark">
                    <span>{entry.replyAuthor || "원장님"} 답글</span>
                    {entry.repliedAt && (
                      <span className="font-normal text-muted">
                        {entry.repliedAt.slice(0, 10)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-earth">
                    {entry.replyContent}
                  </p>
                </div>
              )}

              {/* Staff Reply Editor */}
              {isStaff && replyOpenId === entry.id && (
                <div className="mt-4 flex gap-2">
                  <input
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="원장·교사 공식 답글을 입력하세요..."
                    className="flex-1 rounded-xl border border-forest/20 bg-cream px-3.5 py-2 text-sm"
                  />
                  <button
                    onClick={() => handleReply(entry.id)}
                    className="btn-forest rounded-xl px-4 py-2 text-xs font-bold"
                  >
                    답글 저장
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
