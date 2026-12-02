"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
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
}

const PROMPT_CHIPS = [
  "🏠 幫我的客廳挑一幅畫",
  "💰 預算 2 萬內的原創油畫",
  "🔄 了解每月換畫租賃方案",
  "🎁 推薦附真品證書的喬遷賀禮",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "您好，歡迎來到墨境畫廊。我是您的線上藝術顧問，可以依據您的**空間風格、牆面尺寸或預算**挑選真跡原作，也歡迎直接上傳一張客廳或辦公室的牆面照片，由我為您搭畫配對。",
};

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
  const { watchlistIds, toggleWatchlist } = useStorefront();

  const [isOpen, setIsOpen] = useState(false);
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
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const msgSeqRef = useRef(1);

  const nextMsgId = (prefix: string) => {
    msgSeqRef.current += 1;
    return `${prefix}-${msgSeqRef.current}`;
  };

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, isOpen]);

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

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text && !attachedImage) return;
    if (loading) return;

    const userMsg: ChatMessage = {
      id: nextMsgId("user"),
      role: "user",
      content: text || "請根據我上傳的空間照片，推薦適合掛在牆上的畫作。",
      imagePreview: attachedImage?.dataUrl,
    };

    const nextMessages = [...messages, userMsg];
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

      const assistantMsg: ChatMessage = {
        id: nextMsgId("assistant"),
        role: "assistant",
        content:
          data.reply ??
          data.error ??
          "抱歉，目前暫時無法取得推薦結果，請稍後再試一次。",
        artworks: Array.isArray(data.artworks) ? data.artworks : [],
        mode: data.mode,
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
  };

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
  };

  return (
    <>
      {/* 右下角極簡東方美學懸浮啟動鈕 */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="開啟藝術顧問線上挑畫視窗"
          className="fixed bottom-5 right-4 sm:right-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#1C1917] text-[#FAF9F6] px-4 sm:px-5 py-3 text-xs sm:text-sm font-medium shadow-[0_14px_34px_rgba(28,25,23,0.28)] border border-stone-700/60 hover:bg-[#9A3412] hover:border-[#9A3412] transition-all duration-200 cursor-pointer"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400" />
          </span>
          <span className="tracking-wide whitespace-nowrap">
            ✨ 藝術顧問線上挑畫
          </span>
        </button>
      )}

      {/* 懸浮對話視窗 */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="墨境畫廊 AI 線上藝術顧問"
          className="fixed bottom-4 right-3 sm:right-6 z-50 w-[calc(100vw-24px)] sm:w-[420px] max-h-[82vh] h-[620px] flex flex-col rounded-2xl border border-[#E7E5E4] bg-[#FAF9F6] shadow-[0_24px_64px_rgba(28,25,23,0.24)] overflow-hidden"
        >
          {/* 頂部美術館標題列 */}
          <header className="bg-[#1C1917] text-[#FAF9F6] px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] bg-[#9A3412] text-[#FAF9F6] font-serif-gallery text-xs font-semibold shrink-0">
                墨
              </span>
              <div className="min-w-0">
                <h2 className="font-serif-gallery text-sm font-semibold tracking-wider truncate">
                  墨境 AI 線上藝術顧問
                </h2>
                <p className="text-[10px] text-stone-300 truncate">
                  對話式挑畫 · 空間搭畫 · 租賃換畫諮詢
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="重新開始對話"
                className="rounded-full px-2 py-1 text-[11px] text-stone-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                重設
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="關閉藝術顧問視窗"
                className="rounded-full px-2 py-1 text-sm text-stone-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>
          </header>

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
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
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

                  {/* 內嵌橫向作品推薦卡片 */}
                  {!isUser && msg.artworks && msg.artworks.length > 0 && (
                    <div className="w-full space-y-2">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#9A3412] font-medium pl-1">
                        為您精選 {msg.artworks.length} 件館藏真跡
                      </p>
                      <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                        {msg.artworks.map((aw) => {
                          const isWatching = watchlistIds.includes(
                            aw.artwork_id
                          );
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
                              className="w-56 shrink-0 rounded-xl border border-[#E7E5E4] bg-white overflow-hidden shadow-xs flex flex-col justify-between"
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
                                  onClick={() => setIsOpen(false)}
                                  className="flex-1 text-center rounded-full bg-[#1C1917] py-1.5 px-2 text-[10px] font-medium text-[#FAF9F6] hover:bg-[#9A3412] transition-colors whitespace-nowrap"
                                >
                                  查看詳情 / 虛擬試掛
                                </Link>
                                <button
                                  type="button"
                                  disabled={watchBusyId === aw.artwork_id}
                                  onClick={() =>
                                    handleQuickWatch(aw.artwork_id)
                                  }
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

            {/* 初次開啟顯示 4 個快捷提問氣泡 */}
            {messages.length === 1 && !loading && (
              <div className="pt-1 space-y-2">
                <p className="text-[11px] text-[#78716C] pl-1">
                  快速探索情境（點擊即可提問）：
                </p>
                <div className="flex flex-wrap gap-2">
                  {PROMPT_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => sendMessage(chip)}
                      className="rounded-full border border-[#E7E5E4] bg-white px-3 py-1.5 text-xs text-[#1C1917] hover:border-[#9A3412] hover:text-[#9A3412] transition-colors cursor-pointer text-left"
                    >
                      {chip}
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
                  <span>正在為您檢索館藏與分析空間比例...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* 底部輸入區＋空間照片上傳 */}
          <div className="border-t border-[#E7E5E4] bg-white p-3 space-y-2 shrink-0">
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
                sendMessage();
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
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E5E4] bg-[#FAF9F6] text-[#57534E] hover:border-[#9A3412] hover:text-[#9A3412] transition-colors shrink-0 cursor-pointer"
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
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="輸入空間風格、預算，或上傳牆面照..."
                className="flex-1 min-w-0 rounded-full border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#1C1917] focus:bg-white focus:outline-none"
              />

              <button
                type="submit"
                disabled={loading || (!input.trim() && !attachedImage)}
                className="rounded-full bg-[#9A3412] px-4 py-2 text-xs font-medium text-white hover:bg-[#7C2D12] disabled:opacity-45 transition-colors shrink-0 cursor-pointer"
              >
                送出
              </button>
            </form>
          </div>
        </section>
      )}
    </>
  );
}
