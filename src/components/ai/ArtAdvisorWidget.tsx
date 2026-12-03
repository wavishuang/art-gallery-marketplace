"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStorefront } from "@/components/providers/StorefrontProvider";
import type { AdvisorArtworkCardDTO } from "@/lib/ai-advisor";
import { formatNTD } from "@/types/artwork";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  imagePreview?: string;
  artworks?: AdvisorArtworkCardDTO[];
  mode?: "gemini" | "fallback";
  syncedToGallery?: boolean;
}

const PROMPT_CHIPS = [
  "適合北歐風客廳的抽象畫",
  "預算 3 萬元以內的風景油畫",
  "可月租換畫的當代水墨作品",
] as const;

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "您好，我是墨境畫廊的線上藝術顧問。請以自然語言告訴我您的**畫作風格、色調偏好、空間擺設或預算範圍**，或上傳一張牆面照片——為您挑選作品的同時，左側主畫面畫廊也會即時篩選並高亮呈現推薦真跡。",
};

function stripMarkdownBold(text: string) {
  return text.replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
}

function summarizeCurationNote(text: string): string {
  const firstParagraph = text.split("\n").find((line) => line.trim().length > 0) ?? text;
  const plain = stripMarkdownBold(firstParagraph);
  return plain.length > 92 ? `${plain.slice(0, 92)}…` : plain;
}

function renderFormattedText(text: string) {
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    const segments = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? "mt-1.5" : ""}>
        {segments.map((seg, segIdx) => {
          if (seg.startsWith("**") && seg.endsWith("**")) {
            return (
              <strong key={segIdx} className="font-semibold text-[#1C1917]">
                {seg.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={segIdx}>{seg}</React.Fragment>;
        })}
      </p>
    );
  });
}

export function ArtAdvisorWidget() {
  const pathname = usePathname();
  const {
    watchlistIds,
    toggleWatchlist,
    isAiDrawerOpen,
    setIsAiDrawerOpen,
    pendingAiPrompt,
    clearPendingAiPrompt,
    aiRecommendation,
    applyAiRecommendation,
    clearAiRecommendation,
  } = useStorefront();

  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [watchBusyId, setWatchBusyId] = useState<string | null>(null);

  // 空間照片上傳狀態
  const [attachedImage, setAttachedImage] = useState<{
    dataUrl: string;
    mimeType: string;
    fileName: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const msgSeqRef = useRef(1);
  const messagesRef = useRef<ChatMessage[]>(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const nextMsgId = (prefix: string) => {
    msgSeqRef.current += 1;
    return `${prefix}-${msgSeqRef.current}`;
  };

  // 按下 ESC 關閉右側滑出抽屜
  useEffect(() => {
    if (!isAiDrawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsAiDrawerOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isAiDrawerOpen, setIsAiDrawerOpen]);

  // 開啟抽屜或有新訊息時自動捲動至底部
  useEffect(() => {
    if (isAiDrawerOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, isAiDrawerOpen]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAttachedImage({
          dataUrl: reader.result,
          mimeType: file.type || "image/jpeg",
          fileName: file.name,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const sendMessage = useCallback(
    async (overrideText?: string) => {
      const text = (overrideText ?? input).trim();
      if (!text && !attachedImage) return;
      if (loading) return;

      const queryLabel =
        text || "依我上傳的空間照片推薦畫作";

      const userMsg: ChatMessage = {
        id: nextMsgId("user"),
        role: "user",
        content:
          text || "請根據我上傳的空間照片，推薦適合掛在牆上的畫作。",
        imagePreview: attachedImage?.dataUrl,
      };

      const nextMessages = [...messagesRef.current, userMsg];
      const imageToSend = attachedImage;

      setMessages(nextMessages);
      if (!overrideText) setInput("");
      setAttachedImage(null);
      setLoading(true);

      try {
        const res = await fetch("/api/ai-advisor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: nextMessages
              .filter((m) => m.id !== "welcome")
              .map((m) => ({ role: m.role, content: m.content })),
            imageBase64: imageToSend?.dataUrl,
            imageMimeType: imageToSend?.mimeType,
          }),
        });

        const data = (await res.json()) as {
          reply?: string;
          artworks?: AdvisorArtworkCardDTO[];
          mode?: "gemini" | "fallback";
          error?: string;
        };

        const recommendedArtworks = Array.isArray(data.artworks)
          ? data.artworks
          : [];
        const replyText =
          data.reply ??
          data.error ??
          "抱歉，目前暫時無法取得推薦結果，請稍後再試一次。";

        const syncedToGallery = recommendedArtworks.length > 0;
        if (syncedToGallery) {
          applyAiRecommendation({
            queryLabel,
            curationNote: summarizeCurationNote(replyText),
            artworkIds: recommendedArtworks.map((aw) => aw.artwork_id),
            artworks: recommendedArtworks,
            mode: data.mode,
          });
        }

        const assistantMsg: ChatMessage = {
          id: nextMsgId("assistant"),
          role: "assistant",
          content: replyText,
          artworks: recommendedArtworks,
          mode: data.mode,
          syncedToGallery,
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: nextMsgId("err"),
            role: "assistant",
            content: "網路連線暫時中斷，請稍後再重新提問。",
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [input, attachedImage, loading, applyAiRecommendation]
  );

  // 支援從外部按鈕帶入預設提問直接發送
  useEffect(() => {
    if (!isAiDrawerOpen || !pendingAiPrompt) return;
    const promptToSend = pendingAiPrompt;
    const timer = window.setTimeout(() => {
      clearPendingAiPrompt();
      void sendMessage(promptToSend);
    }, 80);
    return () => window.clearTimeout(timer);
  }, [isAiDrawerOpen, pendingAiPrompt, clearPendingAiPrompt, sendMessage]);

  const handleQuickWatch = async (artworkId: string) => {
    if (watchBusyId) return;
    setWatchBusyId(artworkId);
    await toggleWatchlist(artworkId);
    setWatchBusyId(null);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setAttachedImage(null);
    setInput("");
    clearAiRecommendation();
  };

  const isOnGalleryListingPage = pathname === "/" || pathname === "/explore";

  return (
    <>
      {/* 右下角極簡東方美學懸浮啟動鈕（抽屜關閉時顯示） */}
      {!isAiDrawerOpen && (
        <button
          type="button"
          onClick={() => setIsAiDrawerOpen(true)}
          aria-label="開啟 AI 線上協助與尋找畫作右側抽屜"
          aria-controls="ai-advisor-drawer"
          className="print:hidden fixed bottom-5 right-4 sm:right-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#1C1917] text-[#FAF9F6] px-4 sm:px-5 py-3 text-xs sm:text-sm font-medium shadow-[0_14px_34px_rgba(28,25,23,0.28)] border border-stone-700/60 hover:bg-[#9A3412] hover:border-[#9A3412] transition-all duration-200 cursor-pointer"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400" />
          </span>
          <span className="tracking-wide whitespace-nowrap">
            ✨ AI 線上協助 / 尋找畫作
          </span>
          {aiRecommendation && (
            <span className="inline-flex items-center rounded-full bg-[#9A3412] px-2 py-0.5 text-[10px] font-semibold text-white">
              已篩選 {aiRecommendation.artworkIds.length}
            </span>
          )}
        </button>
      )}

      {/* 半透明背景遮罩：桌機採輕透遮罩保留左側畫作預覽，點擊即可關閉 */}
      <div
        aria-hidden="true"
        onClick={() => setIsAiDrawerOpen(false)}
        className={`print:hidden fixed inset-0 z-50 transition-opacity duration-300 ${
          isAiDrawerOpen
            ? "opacity-100 pointer-events-auto bg-[#1C1917]/40 md:bg-[#1C1917]/18"
            : "opacity-0 pointer-events-none bg-transparent"
        }`}
      />

      {/* 右側滑出抽屜（桌機 420–440px 不遮擋左側畫廊；手機自適應底部全寬抽屜） */}
      <aside
        id="ai-advisor-drawer"
        role="dialog"
        aria-modal="false"
        aria-label="墨境畫廊 AI 線上藝術顧問抽屜"
        aria-hidden={!isAiDrawerOpen}
        className={`print:hidden fixed z-50 flex flex-col bg-[#FAF9F6] border-[#E7E5E4] shadow-[-16px_0_48px_rgba(28,25,23,0.18)] transition-transform duration-300 ease-out overflow-hidden
          inset-x-0 bottom-0 h-[90dvh] rounded-t-2xl border-t
          md:inset-y-0 md:left-auto md:right-0 md:h-full md:w-[420px] lg:w-[440px] md:rounded-none md:border-t-0 md:border-l
          ${
            isAiDrawerOpen
              ? "translate-y-0 md:translate-x-0 pointer-events-auto"
              : "translate-y-full md:translate-y-0 md:translate-x-full pointer-events-none"
          }`}
      >
        {/* 手機版頂部拖曳識別條 */}
        <div className="md:hidden flex justify-center pt-2 pb-1 bg-[#1C1917] shrink-0">
          <span className="h-1 w-10 rounded-full bg-stone-500/70" />
        </div>

        {/* 抽屜頂部美術館標題列 */}
        <header className="bg-[#1C1917] text-[#FAF9F6] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#9A3412] text-[#FAF9F6] font-serif-gallery text-xs font-semibold shrink-0">
              墨
            </span>
            <div className="min-w-0">
              <h2 className="font-serif-gallery text-sm sm:text-[15px] font-semibold tracking-wider truncate">
                AI 線上藝術顧問・尋畫助手
              </h2>
              <p className="text-[11px] text-stone-300 truncate">
                即時對話挑畫 · 同步更新主畫面畫廊
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              title="重設對話並清除篩選"
              className="rounded-full px-2.5 py-1 text-[11px] text-stone-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              重設
            </button>
            <button
              type="button"
              onClick={() => setIsAiDrawerOpen(false)}
              aria-label="關閉 AI 藝術顧問抽屜"
              title="關閉抽屜 (ESC)"
              className="inline-flex items-center gap-1 rounded-full border border-stone-700 px-2.5 py-1 text-xs text-stone-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline text-[10px] font-mono opacity-75">
                ESC
              </span>
              <span>✕</span>
            </button>
          </div>
        </header>

        {/* 即時連動狀態提示列（有套用 AI 篩選時顯示於抽屜頂部） */}
        {aiRecommendation && (
          <div className="bg-[#9A3412]/[0.07] border-b border-[#9A3412]/20 px-4 py-2.5 flex items-center justify-between gap-2 text-[11px] shrink-0">
            <div className="min-w-0">
              <p className="font-medium text-[#9A3412] truncate">
                ✓ 主頁已高亮顯示 {aiRecommendation.artworkIds.length} 件推薦作品
              </p>
              <p className="text-[#57534E] truncate">
                條件：{aiRecommendation.queryLabel}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {!isOnGalleryListingPage && (
                <Link
                  href="/explore"
                  onClick={() => setIsAiDrawerOpen(false)}
                  className="rounded-full bg-[#1C1917] px-2.5 py-1 text-[10px] font-medium text-white hover:bg-[#9A3412] transition-colors whitespace-nowrap"
                >
                  前往畫廊檢視
                </Link>
              )}
              <button
                type="button"
                onClick={clearAiRecommendation}
                className="rounded-full border border-[#9A3412]/35 bg-white px-2.5 py-1 text-[10px] font-medium text-[#9A3412] hover:bg-[#9A3412] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                清除篩選
              </button>
            </div>
          </div>
        )}

        {/* 對話訊息串流區 */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isUser ? "items-end" : "items-start"
                } space-y-2.5`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    isUser
                      ? "bg-[#1C1917] text-[#FAF9F6] rounded-br-sm"
                      : "bg-white border border-[#E7E5E4] text-[#44403C] rounded-bl-sm shadow-2xs"
                  }`}
                >
                  {msg.imagePreview && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={msg.imagePreview}
                      alt="已上傳的空間照片"
                      className="mb-2 max-h-36 w-full rounded-lg object-cover border border-white/15"
                    />
                  )}
                  {isUser ? (
                    <p>{msg.content}</p>
                  ) : (
                    renderFormattedText(msg.content)
                  )}
                </div>

                {/* 內嵌精選推薦作品卡片 + 同步狀態 */}
                {!isUser && msg.artworks && msg.artworks.length > 0 && (
                  <div className="w-full space-y-2">
                    <div className="flex items-center justify-between gap-2 px-1">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#9A3412] font-semibold">
                        ✨ 已同步至主畫廊 · 精選 {msg.artworks.length} 件真跡
                      </p>
                    </div>
                    <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                      {msg.artworks.map((aw) => {
                        const isWatching = watchlistIds.includes(aw.artwork_id);
                        const statusBadge =
                          aw.current_status === "Available"
                            ? {
                                text: "可購買",
                                cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
                              }
                            : aw.current_status === "Rented_Out"
                            ? {
                                text: "出租中",
                                cls: "bg-amber-50 text-amber-900 border-amber-200",
                              }
                            : {
                                text: "私人收藏中",
                                cls: "bg-stone-100 text-[#44403C] border-[#D6D3D1]",
                              };

                        return (
                          <article
                            key={aw.artwork_id}
                            className="w-56 shrink-0 rounded-xl border border-[#9A3412]/25 bg-white overflow-hidden shadow-xs flex flex-col justify-between"
                          >
                            <div>
                              <div className="relative h-28 w-full bg-stone-100 overflow-hidden">
                                {aw.main_image_url && (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={aw.main_image_url}
                                    alt={aw.title}
                                    className="h-full w-full object-cover"
                                  />
                                )}
                                <span
                                  className={`absolute top-2 left-2 rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusBadge.cls}`}
                                >
                                  {statusBadge.text}
                                </span>
                                {aw.coa_serial_number && (
                                  <span className="absolute top-2 right-2 rounded bg-[#1C1917]/80 px-1.5 py-0.5 font-mono text-[9px] text-[#FAF9F6]">
                                    COA
                                  </span>
                                )}
                              </div>

                              <div className="p-2.5 space-y-1">
                                <h3 className="font-serif-gallery text-xs font-semibold text-[#1C1917] line-clamp-1">
                                  {aw.title}
                                </h3>
                                <p className="text-[10px] text-[#57534E] truncate">
                                  {aw.artist_name} · {aw.dimensions_label}
                                </p>
                                <div className="pt-1 flex items-baseline justify-between gap-1 text-[11px]">
                                  <span className="font-semibold text-[#1C1917]">
                                    {formatNTD(aw.price)}
                                  </span>
                                  {aw.is_rentable && aw.monthly_rent_price && (
                                    <span className="text-[10px] text-[#9A3412]">
                                      月租 {formatNTD(aw.monthly_rent_price)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="px-2.5 pb-2.5 pt-1 flex items-center gap-1.5">
                              <Link
                                href={`/artwork/${aw.artwork_id}`}
                                onClick={() => setIsAiDrawerOpen(false)}
                                className="flex-1 text-center rounded-full bg-[#1C1917] py-1.5 px-2 text-[10px] font-medium text-[#FAF9F6] hover:bg-[#9A3412] transition-colors whitespace-nowrap"
                              >
                                查看詳情 / 試掛
                              </Link>
                              <button
                                type="button"
                                disabled={watchBusyId === aw.artwork_id}
                                onClick={() => handleQuickWatch(aw.artwork_id)}
                                className={`rounded-full border px-2.5 py-1.5 text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                  isWatching
                                    ? "border-[#9A3412] bg-[#9A3412]/10 text-[#9A3412]"
                                    : "border-[#E7E5E4] bg-[#FAF9F6] text-[#1C1917] hover:border-[#9A3412]"
                                }`}
                              >
                                {isWatching ? "♥ 已追蹤" : "♡ 追蹤"}
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* 預設快速提問標籤（Prompt Chips） */}
          {messages.length === 1 && !loading && (
            <div className="pt-1 space-y-2.5">
              <p className="text-[11px] font-medium text-[#78716C] pl-1">
                一鍵快速提問（推薦結果將即時同步左側畫廊）：
              </p>
              <div className="flex flex-col gap-2">
                {PROMPT_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => void sendMessage(chip)}
                    className="group flex items-center justify-between gap-2 rounded-xl border border-[#E7E5E4] bg-white px-3.5 py-2.5 text-xs text-[#1C1917] hover:border-[#9A3412] hover:bg-[#9A3412]/[0.03] transition-colors cursor-pointer text-left"
                  >
                    <span className="group-hover:text-[#9A3412] transition-colors">
                      ✨ {chip}
                    </span>
                    <span className="text-[#A8A29E] group-hover:text-[#9A3412] shrink-0">
                      →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 載入中氣泡 */}
          {loading && (
            <div className="flex items-start">
              <div className="rounded-2xl rounded-bl-sm border border-[#E7E5E4] bg-white px-3.5 py-2.5 text-xs text-[#57534E] flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#9A3412] animate-pulse" />
                <span>正在檢索館藏並同步更新主畫廊...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* 底部快速標籤＋自然語言輸入區＋空間照片上傳 */}
        <div className="border-t border-[#E7E5E4] bg-white p-3.5 space-y-2.5 shrink-0">
          {/* 對話進行中亦可一鍵切換其他快速提問 */}
          {messages.length > 1 && !loading && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {PROMPT_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void sendMessage(chip)}
                  className="rounded-full border border-[#E7E5E4] bg-[#FAF9F6] px-2.5 py-1 text-[11px] text-[#57534E] hover:border-[#9A3412] hover:text-[#9A3412] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {attachedImage && (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[#FAF9F6] border border-[#E7E5E4] px-2.5 py-1.5 text-[11px]">
              <div className="flex items-center gap-2 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={attachedImage.dataUrl}
                  alt="空間預覽"
                  className="h-8 w-8 rounded object-cover shrink-0"
                />
                <span className="truncate text-[#1C1917]">
                  已附加空間照片：{attachedImage.fileName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAttachedImage(null)}
                className="text-[#78716C] hover:text-[#9A3412] shrink-0 cursor-pointer"
              >
                移除
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleImageSelect}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="上傳客廳或辦公室牆面照片請 AI 搭畫"
              aria-label="上傳空間照片"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E7E5E4] bg-[#FAF9F6] text-[#57534E] hover:border-[#9A3412] hover:text-[#9A3412] transition-colors shrink-0 cursor-pointer"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.7}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"
                />
              </svg>
            </button>

            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="輸入風格、色調、空間或預算..."
              className="flex-1 min-w-0 rounded-full border border-[#E7E5E4] bg-[#FAF9F6] px-4 py-2.5 text-xs sm:text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1C1917] focus:bg-white focus:outline-none"
            />

            <button
              type="submit"
              disabled={loading || (!input.trim() && !attachedImage)}
              className="rounded-full bg-[#9A3412] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#7C2D12] disabled:opacity-45 transition-colors shrink-0 cursor-pointer"
            >
              送出
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
