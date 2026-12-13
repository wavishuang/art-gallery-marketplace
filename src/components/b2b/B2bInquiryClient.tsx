"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";

interface UploadedReference {
  name: string;
  url: string;
  isLocalPreview?: boolean;
}

interface B2bInquiryClientProps {
  initialMode: "b2b" | "commission";
  initialArtworkId?: string;
}

const SPACE_TYPES = [
  "飯店／精品旅宿空間",
  "建案公設／接待大廳",
  "企業商辦／會議空間",
  "私人住宅／客廳主牆",
  "餐飲會所／藝文商業空間",
] as const;

const BUDGET_RANGES = [
  "NT$ 100,000 以下（單件原創配置）",
  "NT$ 100,000 – 300,000（住宅或單區軟裝）",
  "NT$ 300,000 – 800,000（多件空間策展提案）",
  "NT$ 800,000 以上（建案公設／星級飯店專案）",
] as const;

export function B2bInquiryClient({
  initialMode,
  initialArtworkId,
}: B2bInquiryClientProps) {
  const [inquiryMode, setInquiryMode] = useState<"b2b" | "commission">(
    initialMode
  );
  const [spaceType, setSpaceType] = useState<string>(SPACE_TYPES[0]);
  const [budgetRange, setBudgetRange] = useState<string>(BUDGET_RANGES[1]);
  const [wallDimensions, setWallDimensions] = useState("");
  const [artworkQuantity, setArtworkQuantity] = useState("1–3 件");
  const [targetTimeline, setTargetTimeline] = useState("1 個月內提案");
  const [referenceArtworkId, setReferenceArtworkId] = useState(
    initialArtworkId ?? ""
  );

  // 聯絡人資訊
  const [contactName, setContactName] = useState("");
  const [firmName, setFirmName] = useState("");
  const [clientRole, setClientRole] = useState("室內設計師 / 軟裝師");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [projectBrief, setProjectBrief] = useState("");

  // 空間平面圖／牆面照片上傳
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploads, setUploads] = useState<UploadedReference[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadNote, setUploadNote] = useState<string | null>(null);

  // 送出結果
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedCaseId, setSubmittedCaseId] = useState<string | null>(null);

  const handleFileChange = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadNote(null);

    const added: UploadedReference[] = [];
    for (const file of Array.from(files).slice(0, 4)) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("category", "b2b-spaces");
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (res.ok) {
          const data = (await res.json()) as { url?: string };
          if (data.url) {
            added.push({ name: file.name, url: data.url });
            continue;
          }
        }
        // 若離線或非圖片格式，退回本機預覽參考
        added.push({
          name: file.name,
          url: URL.createObjectURL(file),
          isLocalPreview: true,
        });
      } catch {
        added.push({
          name: file.name,
          url: URL.createObjectURL(file),
          isLocalPreview: true,
        });
      }
    }

    setUploads((prev) => [...prev, ...added].slice(0, 6));
    setUploadNote(`已附加 ${added.length} 份空間牆面／平面圖參考檔案。`);
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inquiryMode,
          contactName: contactName.trim(),
          firmName: firmName.trim(),
          clientRole,
          email: email.trim(),
          phone: phone.trim(),
          spaceType,
          budgetRange,
          wallDimensions: wallDimensions.trim(),
          artworkQuantity,
          targetTimeline,
          referenceArtworkId: referenceArtworkId.trim(),
          projectBrief: projectBrief.trim(),
          spaceImageUrls: uploads
            .filter((u) => !u.isLocalPreview)
            .map((u) => u.url),
        }),
      });

      const data = (await res.json()) as {
        inquiry_id?: string;
        error?: string;
      };

      if (!res.ok || !data.inquiry_id) {
        throw new Error(
          data.error ?? "提交失敗，請檢查欄位或稍後再試。"
        );
      }

      setSubmittedCaseId(data.inquiry_id);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "網路連線異常，請稍後再試或直接來信 b2b@artinto.art。"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedCaseId) {
    return (
      <div className="rounded-2xl border border-[#2A5C6A]/35 bg-white p-8 sm:p-10 space-y-6 text-center">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#2A5C6A]/10 text-[#2A5C6A] text-xl font-semibold">
          ✓
        </div>
        <div className="space-y-2">
          <p className="font-mono text-xs tracking-[0.18em] text-[#2A5C6A] font-semibold">
            {submittedCaseId}
          </p>
          <h2 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#0B3D36]">
            已收到您的
            {inquiryMode === "commission"
              ? "藝術家風格委託需求"
              : "空間美學選畫專案詢價"}
          </h2>
          <p className="text-sm text-[#5C6360] max-w-lg mx-auto leading-relaxed">
            墨白朱青 ARTINTO 空間策展顧問將於{" "}
            <strong className="text-[#0B3D36]">1 個工作日內</strong>{" "}
            寄送初步精選原創提案與高解析空間實景示意至{" "}
            <span className="font-mono text-[#1E1E20]">{email}</span>。
          </p>
        </div>

        <div className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-4 max-w-lg mx-auto text-left text-xs space-y-1.5 text-[#5C6360]">
          <p>
            <strong className="text-[#0B3D36]">專案類型：</strong>
            {inquiryMode === "commission"
              ? "藝術家風格委託（Art Commission）"
              : "B2B 商業與住宅空間軟裝選畫專案"}
          </p>
          <p>
            <strong className="text-[#0B3D36]">空間性質：</strong>
            {spaceType} · 預算區間：{budgetRange}
          </p>
          {wallDimensions && (
            <p>
              <strong className="text-[#0B3D36]">預計牆面尺寸：</strong>
              {wallDimensions}（預計配置 {artworkQuantity}）
            </p>
          )}
          {uploads.length > 0 && (
            <p>
              <strong className="text-[#0B3D36]">已附空間圖檔：</strong>
              {uploads.length} 份
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/explore"
            className="rounded-full bg-[#0B3D36] px-6 py-2.5 text-xs font-medium text-[#F7F5EF] hover:bg-[#C63D2F] transition-colors"
          >
            繼續瀏覽原創作品庫
          </Link>
          <button
            type="button"
            onClick={() => {
              setSubmittedCaseId(null);
              setProjectBrief("");
            }}
            className="rounded-full border border-[#DDDAD3] bg-white px-5 py-2.5 text-xs font-medium text-[#0B3D36] hover:border-[#0B3D36] transition-colors cursor-pointer"
          >
            提交另一筆專案詢價
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#DDDAD3] bg-white p-6 sm:p-9 space-y-7"
    >
      {/* 1. 服務類別切換：B2B 空間選畫 vs 藝術家風格委託 */}
      <div className="space-y-3">
        <p className="text-xs font-semibold tracking-wider text-[#0B3D36]">
          一、選擇專案諮詢類別
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setInquiryMode("b2b")}
            className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
              inquiryMode === "b2b"
                ? "border-[#2A5C6A] bg-[#2A5C6A]/[0.06] ring-1 ring-[#2A5C6A]"
                : "border-[#DDDAD3] bg-[#F7F5EF]/60 hover:border-[#0B3D36]/40"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#0B3D36]">
                空間軟裝選畫專案（B2B Trade）
              </span>
              <span className="rounded-full bg-[#2A5C6A] px-2 py-0.5 text-[10px] font-medium text-[#F7F5EF]">
                For Trade
              </span>
            </div>
            <p className="text-xs text-[#5C6360] mt-1.5 leading-relaxed">
              適用於室內設計師、建築師、飯店與建案公設，由策展顧問協助媒合現貨原作與空間實景示意。
            </p>
          </button>

          <button
            type="button"
            onClick={() => setInquiryMode("commission")}
            className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
              inquiryMode === "commission"
                ? "border-[#C63D2F] bg-[#C63D2F]/[0.05] ring-1 ring-[#C63D2F]"
                : "border-[#DDDAD3] bg-[#F7F5EF]/60 hover:border-[#0B3D36]/40"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#0B3D36]">
                藝術家風格委託（Art Commission）
              </span>
              <span className="rounded-full bg-[#0B3D36] px-2 py-0.5 text-[10px] font-medium text-[#F7F5EF]">
                專屬訂製
              </span>
            </div>
            <p className="text-xs text-[#5C6360] mt-1.5 leading-relaxed">
              依指定牆面尺幅、空間色調與喜愛藝術家語彙，由平台媒合創作者量身繪製獨一無二的原創作品。
            </p>
          </button>
        </div>
      </div>

      {/* 2. 空間類型、尺寸與預算 */}
      <div className="space-y-4 pt-2 border-t border-[#DDDAD3]">
        <p className="text-xs font-semibold tracking-wider text-[#0B3D36]">
          二、空間類型、牆面尺幅與預算區間
        </p>

        <div className="space-y-2">
          <span className="block text-xs text-[#5C6360]">空間性質 *</span>
          <div className="flex flex-wrap gap-2">
            {SPACE_TYPES.map((st) => {
              const active = spaceType === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSpaceType(st)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-[#2A5C6A] bg-[#2A5C6A] text-[#F7F5EF]"
                      : "border-[#DDDAD3] bg-[#F7F5EF] text-[#1E1E20] hover:border-[#0B3D36]"
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="b2b-wall-size"
              className="block text-xs font-medium text-[#0B3D36]"
            >
              牆面或期望畫作尺寸（選填）
            </label>
            <input
              id="b2b-wall-size"
              type="text"
              value={wallDimensions}
              onChange={(e) => setWallDimensions(e.target.value)}
              placeholder="例如：寬 280 × 高 240 cm 客廳主牆"
              className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] placeholder:text-[#5C6360]/60 focus:border-[#0B3D36] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="b2b-quantity"
              className="block text-xs font-medium text-[#0B3D36]"
            >
              預計配置件數與時程
            </label>
            <div className="grid grid-cols-2 gap-2">
              <select
                id="b2b-quantity"
                value={artworkQuantity}
                onChange={(e) => setArtworkQuantity(e.target.value)}
                className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3 py-2.5 text-xs text-[#1E1E20] focus:border-[#0B3D36] focus:bg-white focus:outline-none"
              >
                <option value="1 件焦點原作">1 件焦點原作</option>
                <option value="1–3 件">1–3 件</option>
                <option value="4–8 件">4–8 件</option>
                <option value="10 件以上大型專案">10 件以上</option>
              </select>
              <select
                aria-label="預計提案時程"
                value={targetTimeline}
                onChange={(e) => setTargetTimeline(e.target.value)}
                className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3 py-2.5 text-xs text-[#1E1E20] focus:border-[#0B3D36] focus:bg-white focus:outline-none"
              >
                <option value="1 週內急件提案">1 週內急件</option>
                <option value="1 個月內提案">1 個月內</option>
                <option value="2–3 個月完工配置">2–3 個月</option>
                <option value="前期設計規劃中">前期規劃中</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="b2b-budget"
              className="block text-xs font-medium text-[#0B3D36]"
            >
              專案預算區間 *
            </label>
            <select
              id="b2b-budget"
              value={budgetRange}
              onChange={(e) => setBudgetRange(e.target.value)}
              className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs text-[#1E1E20] focus:border-[#0B3D36] focus:bg-white focus:outline-none font-tabular"
            >
              {BUDGET_RANGES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="b2b-artwork-ref"
              className="block text-xs font-medium text-[#0B3D36]"
            >
              參考作品編號或心儀藝術家（選填）
            </label>
            <input
              id="b2b-artwork-ref"
              type="text"
              value={referenceArtworkId}
              onChange={(e) => setReferenceArtworkId(e.target.value)}
              placeholder="例如：ART-2026-00001 或 林澄川水墨風格"
              className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] placeholder:text-[#5C6360]/60 focus:border-[#0B3D36] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* 3. 上傳空間平面圖／牆面現場照片 */}
      <div className="space-y-3 pt-2 border-t border-[#DDDAD3]">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-wider text-[#0B3D36]">
            三、上傳空間平面圖或牆面現場照片（選填，最多 6 份）
          </p>
          <span className="text-[11px] text-[#5C6360]">
            支援 JPG / PNG / WebP
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files)}
        />

        <div
          onClick={() => fileInputRef.current?.click()}
          className="rounded-xl border border-dashed border-[#2A5C6A]/50 bg-[#F7F5EF]/80 hover:bg-[#E8E6E1]/50 p-6 text-center space-y-2 cursor-pointer transition-colors"
        >
          <p className="text-sm font-medium text-[#0B3D36]">
            {uploading
              ? "正在上傳空間圖檔..."
              : "點擊上傳空間平面圖、3D 渲染圖或牆面實拍照"}
          </p>
          <p className="text-xs text-[#5C6360]">
            附圖將協助策展顧問精準評估採光色溫與牆面留白比例，並提供高解析掛畫實景示意
          </p>
        </div>

        {uploadNote && (
          <p className="text-xs text-[#2A5C6A] font-medium">{uploadNote}</p>
        )}

        {uploads.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {uploads.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="rounded-lg border border-[#DDDAD3] bg-[#F7F5EF] overflow-hidden"
              >
                <div className="aspect-[4/3] bg-[#E8E6E1]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="px-2.5 py-1.5 flex items-center justify-between gap-1 text-[11px]">
                  <span className="truncate text-[#1E1E20]">{item.name}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setUploads((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="text-[#C63D2F] hover:underline shrink-0 cursor-pointer"
                  >
                    移除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. 聯絡人與專案補充說明 */}
      <div className="space-y-4 pt-2 border-t border-[#DDDAD3]">
        <p className="text-xs font-semibold tracking-wider text-[#0B3D36]">
          四、聯絡窗口與專案說明
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="b2b-name"
              className="block text-xs font-medium text-[#0B3D36]"
            >
              聯絡人姓名 *
            </label>
            <input
              id="b2b-name"
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="例如：陳語晴"
              className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] focus:border-[#0B3D36] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="b2b-firm"
              className="block text-xs font-medium text-[#0B3D36]"
            >
              設計事務所／公司／建案名稱
            </label>
            <input
              id="b2b-firm"
              type="text"
              value={firmName}
              onChange={(e) => setFirmName(e.target.value)}
              placeholder="例如：青墨空間設計事務所"
              className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] focus:border-[#0B3D36] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="b2b-role"
              className="block text-xs font-medium text-[#0B3D36]"
            >
              您的角色身分
            </label>
            <select
              id="b2b-role"
              value={clientRole}
              onChange={(e) => setClientRole(e.target.value)}
              className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-xs text-[#1E1E20] focus:border-[#0B3D36] focus:bg-white focus:outline-none"
            >
              <option value="室內設計師 / 軟裝師">室內設計師 / 軟裝師</option>
              <option value="建築師 / 空間規劃師">建築師 / 空間規劃師</option>
              <option value="建案業主 / 飯店與商辦採購">
                建案業主 / 飯店與商辦採購
              </option>
              <option value="私人住宅屋主 / 收藏家">
                私人住宅屋主 / 收藏家
              </option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="b2b-phone"
              className="block text-xs font-medium text-[#0B3D36]"
            >
              聯絡電話
            </label>
            <input
              id="b2b-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0912-345-678 或 02-2700-8800"
              className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] focus:border-[#0B3D36] focus:bg-white focus:outline-none font-tabular"
            />
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <label
              htmlFor="b2b-email"
              className="block text-xs font-medium text-[#0B3D36]"
            >
              電子信箱（接收空間選畫提案） *
            </label>
            <input
              id="b2b-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="designer@studio.com"
              className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-sm text-[#1E1E20] focus:border-[#0B3D36] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <label
              htmlFor="b2b-brief"
              className="block text-xs font-medium text-[#0B3D36]"
            >
              空間風格、材質色調與策展需求說明
            </label>
            <textarea
              id="b2b-brief"
              rows={4}
              value={projectBrief}
              onChange={(e) => setProjectBrief(e.target.value)}
              placeholder="例如：空間以淺橡木、清水模與暖白牆面為主，希望尋找一幅沉靜帶有一抹朱砂或青瓷色階的大尺幅原作作為客廳焦點..."
              className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] p-3.5 text-sm text-[#1E1E20] leading-relaxed focus:border-[#0B3D36] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-[#C63D2F]/35 bg-[#C63D2F]/8 px-4 py-3 text-xs font-medium text-[#A83226]"
        >
          ⚠ {submitError}
        </div>
      )}

      {/* 提交主按鈕（現代朱砂 #C63D2F） */}
      <div className="pt-3 border-t border-[#DDDAD3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[#5C6360]">
          亦可直接來信專屬專案窗口：{" "}
          <a
            href="mailto:b2b@artinto.art"
            className="font-mono font-medium text-[#2A5C6A] hover:text-[#C63D2F] underline underline-offset-2"
          >
            b2b@artinto.art
          </a>
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-full bg-[#C63D2F] px-8 py-3.5 text-sm font-medium text-[#F7F5EF] hover:bg-[#A83226] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {submitting
            ? "提交專案詢價中..."
            : inquiryMode === "commission"
              ? "提交藝術家風格委託需求"
              : "提交 B2B 空間專案詢價"}
        </button>
      </div>
    </form>
  );
}
