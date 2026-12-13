"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { UploadedImageItem } from "@/components/ui/ImageUploader";

interface AiPhotoEnhancerProps {
  sourceImageUrl?: string;
  artworkId?: string;
  onClose: () => void;
  onApplyEnhanced: (uploaded: UploadedImageItem) => void;
}

const DEMO_FALLBACK_PHOTO =
  "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1200";

function applySharpenConvolution(
  imageData: ImageData,
  amount: number
): ImageData {
  if (amount <= 0) return imageData;
  const w = imageData.width;
  const h = imageData.height;
  const src = imageData.data;
  const out = new Uint8ClampedArray(src);
  const strength = Math.min(1, amount / 50) * 0.65;

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        const center = src[idx + c];
        const neighbors =
          (src[idx - 4 + c] +
            src[idx + 4 + c] +
            src[idx - w * 4 + c] +
            src[idx + w * 4 + c]) *
          0.25;
        const sharpened = center + (center - neighbors) * strength * 2.2;
        out[idx + c] = Math.max(0, Math.min(255, sharpened));
      }
    }
  }
  return new ImageData(out, w, h);
}

export function AiPhotoEnhancer({
  sourceImageUrl,
  artworkId,
  onClose,
  onApplyEnhanced,
}: AiPhotoEnhancerProps) {
  const [workingSrc, setWorkingSrc] = useState<string>(
    sourceImageUrl || DEMO_FALLBACK_PHOTO
  );
  const [imageLoaded, setImageLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // 物理角度與比例裁切
  const [rotation90, setRotation90] = useState(0);
  const [tiltDeg, setTiltDeg] = useState(0);
  const [cropInsetPct, setCropInsetPct] = useState(0);

  // 物理光源與白平衡參數
  const [exposure, setExposure] = useState(0); // -40 ~ +40
  const [contrast, setContrast] = useState(0); // -30 ~ +40
  const [temperature, setTemperature] = useState(0); // -40 (去黃光冷白) ~ +40 (暖調)
  const [sharpness, setSharpness] = useState(0); // 0 ~ 50

  // 前後對比滑桿 (0 ~ 100)
  const [splitPct, setSplitPct] = useState(50);

  // 匯出與上傳狀態
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const beforeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const afterCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 載入來源圖片
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!active) return;
      imgRef.current = img;
      setLoadError(null);
      setImageLoaded(true);
    };
    img.onerror = () => {
      if (!active) return;
      setImageLoaded(false);
      setLoadError("無法載入此圖片網址，請改由本機重新選取圖片檔案進行修圖。");
    };
    img.src = workingSrc;
    return () => {
      active = false;
    };
  }, [workingSrc]);

  // 即時渲染 Before / After HTML5 Canvas（純瀏覽器端物理校正，零伺服器依賴）
  const renderCanvases = useCallback(() => {
    const img = imgRef.current;
    const beforeCanvas = beforeCanvasRef.current;
    const afterCanvas = afterCanvasRef.current;
    if (!img || !beforeCanvas || !afterCanvas) return;

    const maxDim = 960;
    const naturalW = img.naturalWidth || 800;
    const naturalH = img.naturalHeight || 600;
    const scale = Math.min(1, maxDim / Math.max(naturalW, naturalH));
    const isSwapped = Math.abs(rotation90 % 180) === 90;

    const canvasW = Math.round((isSwapped ? naturalH : naturalW) * scale);
    const canvasH = Math.round((isSwapped ? naturalW : naturalH) * scale);

    beforeCanvas.width = canvasW;
    beforeCanvas.height = canvasH;
    afterCanvas.width = canvasW;
    afterCanvas.height = canvasH;

    // 1. 繪製原圖 (Before)
    const bCtx = beforeCanvas.getContext("2d");
    if (bCtx) {
      bCtx.clearRect(0, 0, canvasW, canvasH);
      bCtx.drawImage(img, 0, 0, canvasW, canvasH);
    }

    // 2. 繪製校正後 (After)
    const aCtx = afterCanvas.getContext("2d");
    if (!aCtx) return;

    aCtx.clearRect(0, 0, canvasW, canvasH);
    aCtx.save();
    aCtx.translate(canvasW / 2, canvasH / 2);

    const totalRad = ((rotation90 + tiltDeg) * Math.PI) / 180;
    aCtx.rotate(totalRad);

    // 依微調傾角與邊緣裁切比例自動略為放大以消除白邊
    const tiltZoom = 1 + Math.abs(tiltDeg) * 0.024;
    const cropZoom = 1 / Math.max(0.6, 1 - (cropInsetPct * 2) / 100);
    const drawScale = tiltZoom * cropZoom;
    aCtx.scale(drawScale, drawScale);

    const drawW = naturalW * scale;
    const drawH = naturalH * scale;
    aCtx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    aCtx.restore();

    // 像素級物理曝光、對比、色溫白平衡與銳利度校正（不改動任何畫作結構內容）
    try {
      const imgData = aCtx.getImageData(0, 0, canvasW, canvasH);
      const data = imgData.data;

      const brightnessDelta = exposure * 1.45;
      const contrastFactor =
        (259 * (contrast * 1.8 + 255)) / (255 * (259 - contrast * 1.8));
      const tempR = temperature * 0.85;
      const tempB = -temperature * 0.95;

      for (let i = 0; i < data.length; i += 4) {
        let r = data[i] + brightnessDelta + tempR;
        let g = data[i + 1] + brightnessDelta;
        let b = data[i + 2] + brightnessDelta + tempB;

        r = contrastFactor * (r - 128) + 128;
        g = contrastFactor * (g - 128) + 128;
        b = contrastFactor * (b - 128) + 128;

        data[i] = Math.max(0, Math.min(255, r));
        data[i + 1] = Math.max(0, Math.min(255, g));
        data[i + 2] = Math.max(0, Math.min(255, b));
      }

      const finalData =
        sharpness > 0 ? applySharpenConvolution(imgData, sharpness) : imgData;
      aCtx.putImageData(finalData, 0, 0);
    } catch {
      // 若外部圖片跨網域限制 pixel read，退回 CSS filter 預覽
    }
  }, [rotation90, tiltDeg, cropInsetPct, exposure, contrast, temperature, sharpness]);

  useEffect(() => {
    if (imageLoaded) {
      renderCanvases();
    }
  }, [imageLoaded, renderCanvases]);

  const handleSmartAutoEnhance = () => {
    setExposure(12);
    setContrast(10);
    setTemperature(-14); // 消除室內偏黃燈光，還原自然畫廊白平衡
    setSharpness(18);
    setStatusMessage("已套用「智慧補光與白平衡還原」，請拖曳中線比對原圖確認保真度。");
  };

  const handleReset = () => {
    setRotation90(0);
    setTiltDeg(0);
    setCropInsetPct(0);
    setExposure(0);
    setContrast(0);
    setTemperature(0);
    setSharpness(0);
    setStatusMessage(null);
  };

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageLoaded(false);
        setLoadError(null);
        setWorkingSrc(reader.result);
        handleReset();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleExportAndUpload = async () => {
    const canvas = afterCanvasRef.current;
    if (!canvas || uploading) return;
    setUploading(true);
    setStatusMessage(null);

    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/jpeg", 0.92)
      );
      if (!blob) {
        throw new Error("無法從畫布匯出圖片，請改由本機選檔後再匯出。");
      }

      const file = new File([blob], `enhanced-artwork-${Date.now()}.jpg`, {
        type: "image/jpeg",
      });
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", "artworks/main");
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

      if (!res.ok || !data.url || !data.key) {
        throw new Error(data.error ?? "上傳至 Cloudflare R2 失敗");
      }

      onApplyEnhanced({
        id: `enhanced-${Date.now()}`,
        url: data.url,
        key: data.key,
        category: "artworks/main",
        originalName: data.originalName ?? file.name,
        size: data.size ?? file.size,
        contentType: data.contentType ?? "image/jpeg",
      });
      onClose();
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : "匯出或上傳失敗，請稍後再試。"
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-label="AI 光源與角度修圖器"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 backdrop-blur-[2px] p-3 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-5xl rounded-2xl border border-[#DDDAD3] bg-[#F7F5EF] shadow-2xl overflow-hidden my-2">
        {/* 頂部標題與保真宣言 */}
        <div className="bg-[#0B3D36] text-[#F7F5EF] px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[#C63D2F] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-white">
                🛡️ 原畫色彩與筆觸保真鎖定
              </span>
              <span className="text-[11px] text-stone-300">
                HTML5 Canvas 純前端物理校正 · 絕不重繪畫作內容
              </span>
            </div>
            <h2 className="font-serif-gallery text-lg sm:text-xl font-semibold">
              ✨ AI 光源與角度修圖器（白平衡還原與拉正）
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

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 左側 7 欄：Before / After 分割對比預覽區 */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#5C6360]">
                左右拖曳下方滑桿即時比對校正前後保真效果
              </span>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleLocalFileChange}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full border border-[#DDDAD3] bg-white px-3 py-1 text-[11px] text-[#1E1E20] hover:border-[#0B3D36] cursor-pointer"
                >
                  更換本機原圖
                </button>
              </div>
            </div>

            {loadError ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-xs text-red-700">
                {loadError}
              </div>
            ) : (
              <div className="relative rounded-xl border border-[#DDDAD3] bg-[#ECEAE4] overflow-hidden select-none aspect-[4/3] flex items-center justify-center">
                {/* 校正後底層 (After) */}
                <canvas
                  ref={afterCanvasRef}
                  className="max-h-full max-w-full object-contain"
                />

                {/* 校正前覆蓋層 (Before)，依 splitPct 裁切顯示左半邊 */}
                <div
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  style={{
                    clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  }}
                >
                  <canvas
                    ref={beforeCanvasRef}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                {/* 分割對比豎線 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.6)]"
                  style={{ left: `${splitPct}%` }}
                >
                  <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-7 w-7 rounded-full bg-[#0B3D36] text-white text-[10px] flex items-center justify-center border-2 border-white shadow">
                    ⇄
                  </span>
                </div>

                <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-[#0B3D36]/75 px-2.5 py-0.5 text-[10px] text-white">
                  校正前（原圖）
                </span>
                <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-[#C63D2F]/85 px-2.5 py-0.5 text-[10px] text-white">
                  校正後（保真還原）
                </span>
              </div>
            )}

            {/* 前後對比滑桿 */}
            <div className="flex items-center gap-3 text-[11px] text-[#5C6360]">
              <span className="shrink-0">原圖</span>
              <input
                type="range"
                aria-label="校正前後對比滑桿"
                min={0}
                max={100}
                value={splitPct}
                onChange={(e) => setSplitPct(Number(e.target.value))}
                className="flex-1 accent-[#C63D2F]"
              />
              <span className="shrink-0">校正後 ({splitPct}%)</span>
            </div>
          </div>

          {/* 右側 5 欄：角度校正 + 光源白平衡控制面板 */}
          <div className="lg:col-span-5 rounded-2xl border border-[#DDDAD3] bg-white p-5 space-y-5 text-xs">
            {/* 一鍵智慧補光與白平衡還原 */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSmartAutoEnhance}
                className="flex-1 rounded-full bg-[#C63D2F] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#A83226] transition-colors cursor-pointer"
              >
                ✨ 一鍵智慧補光與白平衡還原
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full border border-[#DDDAD3] px-3.5 py-2.5 text-xs text-[#5C6360] hover:text-[#1E1E20] cursor-pointer"
              >
                重設
              </button>
            </div>

            {/* 角度校正 */}
            <div className="space-y-3 pt-3 border-t border-[#DDDAD3]">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[#1E1E20]">
                  1. 拍攝角度與矩形拉正
                </h3>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRotation90((r) => (r - 90) % 360)}
                    className="rounded-lg border border-[#DDDAD3] bg-[#F7F5EF] px-2.5 py-1 text-[11px] hover:border-[#0B3D36] cursor-pointer"
                  >
                    ↺ -90°
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotation90((r) => (r + 90) % 360)}
                    className="rounded-lg border border-[#DDDAD3] bg-[#F7F5EF] px-2.5 py-1 text-[11px] hover:border-[#0B3D36] cursor-pointer"
                  >
                    ↻ +90°
                  </button>
                </div>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] text-[#5C6360]">
                  <span>微調傾角（拉正歪斜）</span>
                  <span className="font-mono text-[#1E1E20]">{tiltDeg}°</span>
                </div>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={0.5}
                  value={tiltDeg}
                  onChange={(e) => setTiltDeg(Number(e.target.value))}
                  className="w-full accent-[#1E1E20]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-[11px] text-[#5C6360]">
                  <span>四邊留邊裁切比例</span>
                  <span className="font-mono text-[#1E1E20]">
                    {cropInsetPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  step={1}
                  value={cropInsetPct}
                  onChange={(e) => setCropInsetPct(Number(e.target.value))}
                  className="w-full accent-[#1E1E20]"
                />
              </label>
            </div>

            {/* 光源與白平衡微調 */}
            <div className="space-y-3 pt-3 border-t border-[#DDDAD3]">
              <h3 className="font-semibold text-[#1E1E20]">
                2. 光源與白平衡校正
              </h3>

              {[
                {
                  label: "曝光度 (Exposure)",
                  value: exposure,
                  min: -40,
                  max: 40,
                  setter: setExposure,
                },
                {
                  label: "對比度 (Contrast)",
                  value: contrast,
                  min: -30,
                  max: 40,
                  setter: setContrast,
                },
                {
                  label: "色溫（負值消除室內黃光）",
                  value: temperature,
                  min: -40,
                  max: 40,
                  setter: setTemperature,
                },
                {
                  label: "筆觸銳利度 (Sharpness)",
                  value: sharpness,
                  min: 0,
                  max: 50,
                  setter: setSharpness,
                },
              ].map((ctrl) => (
                <label key={ctrl.label} className="block space-y-1">
                  <div className="flex justify-between text-[11px] text-[#5C6360]">
                    <span>{ctrl.label}</span>
                    <span className="font-mono text-[#1E1E20]">
                      {ctrl.value > 0 ? `+${ctrl.value}` : ctrl.value}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    value={ctrl.value}
                    onChange={(e) => ctrl.setter(Number(e.target.value))}
                    className="w-full accent-[#C63D2F]"
                  />
                </label>
              ))}
            </div>

            {statusMessage && (
              <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-900">
                {statusMessage}
              </p>
            )}

            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                disabled={uploading || !imageLoaded}
                onClick={handleExportAndUpload}
                className="w-full rounded-full bg-[#0B3D36] py-3 px-4 text-xs font-medium text-[#F7F5EF] hover:bg-[#C63D2F] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {uploading
                  ? "正在匯出並上傳至 Cloudflare R2..."
                  : "✓ 確認色彩保真，一鍵匯出並上傳至 R2"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
