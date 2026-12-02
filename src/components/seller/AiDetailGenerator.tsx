"use client";

import React, { useState } from "react";
import type { DetailCropBox } from "@/app/api/seller/ai-assist/route";
import type { UploadedImageItem } from "@/components/ui/ImageUploader";

interface GeneratedDetailPreview {
  id: string;
  box: DetailCropBox;
  dataUrl: string;
  selected: boolean;
}

interface AiDetailGeneratorProps {
  sourceImageUrl?: string;
  title?: string;
  medium?: string;
  artworkId?: string;
  onClose: () => void;
  onAddDetails: (uploadedItems: UploadedImageItem[]) => void;
}

const DEMO_FALLBACK_PHOTO =
  "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1200";

function subtleSharpen(imageData: ImageData): ImageData {
  const w = imageData.width;
  const h = imageData.height;
  const src = imageData.data;
  const out = new Uint8ClampedArray(src);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        const center = src[idx + c];
        const avg =
          (src[idx - 4 + c] +
            src[idx + 4 + c] +
            src[idx - w * 4 + c] +
            src[idx + w * 4 + c]) *
          0.25;
        out[idx + c] = Math.max(0, Math.min(255, center + (center - avg) * 0.45));
      }
    }
  }
  return new ImageData(out, w, h);
}

async function cropImageOnCanvas(
  img: HTMLImageElement,
  box: DetailCropBox
): Promise<string> {
  const natW = img.naturalWidth || 1000;
  const natH = img.naturalHeight || 800;

  const sx = Math.round(box.x * natW);
  const sy = Math.round(box.y * natH);
  const sw = Math.max(80, Math.round(box.width * natW));
  const sh = Math.max(80, Math.round(box.height * natH));

  const targetSize = 720;
  const aspect = sw / sh;
  const outW = aspect >= 1 ? targetSize : Math.round(targetSize * aspect);
  const outH = aspect >= 1 ? Math.round(targetSize / aspect) : targetSize;

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
  try {
    const imgData = ctx.getImageData(0, 0, outW, outH);
    ctx.putImageData(subtleSharpen(imgData), 0, 0);
  } catch {
    // fallback without pixel sharpening if CORS tainted
  }

  return canvas.toDataURL("image/jpeg", 0.92);
}

function dataUrlToFile(dataUrl: string, filename: string): File {
  const arr = dataUrl.split(",");
  const mime = /:(.*?);/.exec(arr[0])?.[1] || "image/jpeg";
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

export function AiDetailGenerator({
  sourceImageUrl,
  title,
  medium,
  artworkId,
  onClose,
  onAddDetails,
}: AiDetailGeneratorProps) {
  const activeUrl = sourceImageUrl || DEMO_FALLBACK_PHOTO;

  const [analyzing, setAnalyzing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [modeUsed, setModeUsed] = useState<"gemini" | "fallback" | null>(null);
  const [previews, setPreviews] = useState<GeneratedDetailPreview[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyzeAndCrop = async () => {
    setAnalyzing(true);
    setError(null);

    try {
      // 1. 呼叫後端偵測 3 個最佳細節裁切座標
      const res = await fetch("/api/seller/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "detect_detail_crops",
          imageUrl: activeUrl,
          title,
          medium,
        }),
      });
      const data = (await res.json()) as {
        crops?: DetailCropBox[];
        mode?: "gemini" | "fallback";
        error?: string;
      };
      if (!res.ok || !data.crops) {
        throw new Error(data.error ?? "AI 細節座標偵測失敗");
      }

      setModeUsed(data.mode ?? "fallback");

      // 2. 前端高畫質 Canvas 依座標自動裁切並微銳化
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = "anonymous";
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("無法載入主圖進行 Canvas 裁切"));
        el.src = activeUrl;
      });

      const generated: GeneratedDetailPreview[] = [];
      for (let i = 0; i < data.crops.length; i++) {
        const box = data.crops[i];
        const croppedUrl = await cropImageOnCanvas(img, box);
        generated.push({
          id: `crop-${i + 1}`,
          box,
          dataUrl: croppedUrl,
          selected: true,
        });
      }
      setPreviews(generated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "細節圖生成失敗，請稍後再試。"
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const toggleSelect = (id: string) => {
    setPreviews((prev) =>
      prev.map((p) => (p.id === id ? { ...p, selected: !p.selected } : p))
    );
  };

  const handleUploadSelected = async () => {
    const selected = previews.filter((p) => p.selected);
    if (selected.length === 0 || uploading) return;
    setUploading(true);
    setError(null);

    try {
      const uploadedItems: UploadedImageItem[] = [];
      for (let i = 0; i < selected.length; i++) {
        const item = selected[i];
        const file = dataUrlToFile(
          item.dataUrl,
          `detail-${i + 1}-${Date.now()}.jpg`
        );
        const formData = new FormData();
        formData.append("file", file);
        formData.append("category", "artworks/details");
        if (artworkId) formData.append("artworkId", artworkId);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = (await res.json()) as {
          url?: string;
          key?: string;
          size?: number;
          contentType?: string;
          originalName?: string;
          error?: string;
        };

        if (res.ok && data.url && data.key) {
          uploadedItems.push({
            id: `ai-detail-${Date.now()}-${i}`,
            url: data.url,
            key: data.key,
            category: "artworks/details",
            originalName: `${item.box.label}.jpg`,
            size: data.size ?? file.size,
            contentType: data.contentType ?? "image/jpeg",
          });
        } else {
          // 若測試環境無 R2 連線，保留本機預覽仍提示錯誤
          throw new Error(data.error ?? "上傳細節圖至 R2 失敗");
        }
      }

      onAddDetails(uploadedItems);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "上傳細節圖失敗，請稍後再試。"
      );
    } finally {
      setUploading(false);
    }
  };

  const selectedCount = previews.filter((p) => p.selected).length;

  return (
    <div
      role="dialog"
      aria-label="AI 自動生成畫作細節特寫"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 backdrop-blur-[2px] p-3 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-4xl rounded-2xl border border-[#E7E5E4] bg-[#FAF9F6] shadow-2xl overflow-hidden my-4">
        <div className="bg-[#1C1917] text-[#FAF9F6] px-6 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-amber-400">
              AI DETAIL CROP GENERATOR · CANVAS HIGH-RES
            </p>
            <h2 className="font-serif-gallery text-lg sm:text-xl font-semibold mt-0.5">
              🔍 AI 自動生成畫作細節特寫（筆觸・焦點・落款）
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-xs text-stone-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            關閉 ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 主圖焦點框選視覺預覽 + 啟動按鈕 */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-white border border-[#E7E5E4] rounded-2xl p-4">
            <div className="md:col-span-5 relative rounded-xl overflow-hidden bg-stone-100 aspect-[4/3]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeUrl}
                alt="主圖焦點偵測預覽"
                className="h-full w-full object-cover"
              />
              {previews.map((p, idx) => (
                <div
                  key={p.id}
                  style={{
                    left: `${p.box.x * 100}%`,
                    top: `${p.box.y * 100}%`,
                    width: `${p.box.width * 100}%`,
                    height: `${p.box.height * 100}%`,
                  }}
                  className={`absolute border-2 rounded-sm pointer-events-none ${
                    p.selected
                      ? "border-[#9A3412] bg-[#9A3412]/10"
                      : "border-white/60"
                  }`}
                >
                  <span className="inline-block bg-[#9A3412] text-white text-[9px] px-1.5 py-0.5 font-medium">
                    {idx + 1}. {p.box.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="md:col-span-7 space-y-3 text-xs">
              <p className="font-semibold text-[#1C1917] text-sm">
                讓 Gemini 視覺模型自動鎖定 3 大微距焦點
              </p>
              <p className="text-[#57534E] leading-relaxed">
                系統將分析主圖構圖，回傳標準化相對座標並由瀏覽器端 HTML5 Canvas 自動裁切與微銳化，免人工裁圖即可快速補齊「筆觸肌理」、「色彩焦點」與「簽名細節」多圖。
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={analyzing}
                  onClick={handleAnalyzeAndCrop}
                  className="rounded-full bg-[#9A3412] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#7C2D12] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {analyzing
                    ? "正在進行 AI 視覺偵測與 Canvas 高畫質裁切..."
                    : previews.length > 0
                    ? "重新偵測並裁切 3 張特寫"
                    : "🔍 開始偵測並生成 3 張細節特寫"}
                </button>
                {modeUsed && (
                  <span className="text-[11px] text-[#78716C]">
                    引擎：
                    {modeUsed === "gemini" ? "Gemini 3.5 視覺分析" : "智慧構圖座標"}
                  </span>
                )}
              </div>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {error}
            </p>
          )}

          {/* 生成的 3 張細節圖勾選列表 */}
          {previews.length > 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {previews.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSelect(item.id)}
                    className={`rounded-xl border overflow-hidden text-left bg-white transition-all cursor-pointer ${
                      item.selected
                        ? "border-[#9A3412] ring-1 ring-[#9A3412]"
                        : "border-[#E7E5E4] opacity-65"
                    }`}
                  >
                    <div className="relative aspect-square bg-stone-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.dataUrl}
                        alt={item.box.label}
                        className="h-full w-full object-cover"
                      />
                      <span
                        className={`absolute top-2.5 right-2.5 h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                          item.selected
                            ? "bg-[#9A3412] text-white"
                            : "bg-white/90 text-[#57534E] border border-[#D6D3D1]"
                        }`}
                      >
                        {item.selected ? "✓" : ""}
                      </span>
                    </div>
                    <div className="p-3 space-y-1">
                      <p className="text-xs font-semibold text-[#1C1917]">
                        {item.box.label}
                      </p>
                      <p className="text-[11px] text-[#57534E] line-clamp-2">
                        {item.box.description}
                      </p>
                      <p className="font-mono text-[10px] text-[#A8A29E]">
                        ({item.box.x}, {item.box.y}) · {item.box.width}×
                        {item.box.height}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E7E5E4]">
                <span className="text-xs text-[#57534E]">
                  已勾選 <strong className="text-[#1C1917]">{selectedCount}</strong>{" "}
                  張細節特寫，確認後將自動上傳至 Cloudflare R2 (`artworks/details`)。
                </span>
                <button
                  type="button"
                  disabled={selectedCount === 0 || uploading}
                  onClick={handleUploadSelected}
                  className="rounded-full bg-[#1C1917] px-6 py-2.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#9A3412] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {uploading
                    ? "正在上傳至 R2 (artworks/details)..."
                    : `一鍵加入並上傳 ${selectedCount} 張細節圖至 R2`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
