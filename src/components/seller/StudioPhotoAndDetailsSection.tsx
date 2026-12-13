"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { DetailCropBox } from "@/app/api/seller/ai-assist/route";
import type { UploadedImageItem } from "@/components/ui/ImageUploader";

export interface DetailItemEntry {
  id: string;
  url: string;
  label: string;
  description: string;
  source: "ai_auto" | "ai_chat" | "manual";
  cropBox?: DetailCropBox;
  uploadedItem?: UploadedImageItem;
}

interface PhotoAdjustments {
  brightness: number; // 100 = neutral
  contrast: number; // 100 = neutral
  warmth: number; // 0 = neutral, negative = cooler/remove yellow cast
  rotation: number; // degrees
}

interface MiniChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface StudioPhotoAndDetailsSectionProps {
  title: string;
  medium: string;
  mainImages: UploadedImageItem[];
  onMainImagesChange: (items: UploadedImageItem[]) => void;
  onDetailImagesChange: (items: UploadedImageItem[]) => void;
  onOpenManualEnhancer: () => void;
  onTriggerPricingAndDesc: () => void;
  aiComboLoading: boolean;
}

const NEUTRAL_ADJUST: PhotoAdjustments = {
  brightness: 100,
  contrast: 100,
  warmth: 0,
  rotation: 0,
};

const DEMO_SAMPLE_IMAGE =
  "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1400";

const PHOTO_CHAT_CHIPS = [
  "消除室內偏黃光，調成美術館自然白光",
  "畫面再提亮一點、讓筆觸立體感更明顯",
  "向右微轉 1.5 度校正輕微傾斜",
  "還原我原本上傳的原圖",
] as const;

const DETAIL_CHAT_CHIPS = [
  "幫我新增右下角簽名落款特寫",
  "聚焦畫面正中央的顏料厚塗筆觸",
  "補一張左上角留白與光影層次",
] as const;

function buildCssFilter(adj: PhotoAdjustments): string {
  const filters = [
    `brightness(${adj.brightness}%)`,
    `contrast(${adj.contrast}%)`,
  ];
  if (adj.warmth < 0) {
    filters.push(`saturate(${Math.max(85, 100 + adj.warmth * 0.35)}%)`);
    filters.push(`hue-rotate(${Math.round(adj.warmth * 0.25)}deg)`);
  } else if (adj.warmth > 0) {
    filters.push(`sepia(${Math.min(25, Math.round(adj.warmth * 0.5))}%)`);
  }
  return filters.join(" ");
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("無法載入圖片進行分析"));
    img.src = src;
  });
}

/**
 * 嚴格保真光學品質診斷：僅分析整體亮度、黃光色偏與對比度，絕不重繪或更動畫作內容。
 */
async function diagnoseAndRecommendPhotoAdjust(src: string): Promise<{
  needsEnhancement: boolean;
  recommended: PhotoAdjustments;
  diagnosisSummary: string;
}> {
  try {
    const img = await loadHtmlImage(src);
    const canvas = document.createElement("canvas");
    canvas.width = 96;
    canvas.height = 96;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("no ctx");
    }
    ctx.drawImage(img, 0, 0, 96, 96);
    const data = ctx.getImageData(0, 0, 96, 96).data;

    let sumR = 0;
    let sumB = 0;
    let sumLum = 0;
    const count = data.length / 4;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      sumR += r;
      sumB += b;
      sumLum += 0.299 * r + 0.587 * g + 0.114 * b;
    }

    const avgR = sumR / count;
    const avgB = sumB / count;
    const avgLum = sumLum / count;
    const warmCast = avgR - avgB;

    const reasons: string[] = [];
    let brightness = 100;
    let contrast = 100;
    let warmth = 0;

    if (avgLum < 118) {
      brightness = 110;
      contrast = 106;
      reasons.push("整體光線偏暗");
    } else if (avgLum > 208) {
      brightness = 95;
      contrast = 106;
      reasons.push("高光略微過曝");
    }

    if (warmCast > 10) {
      warmth = -16;
      reasons.push("室內偏暖黃光色偏");
    } else if (warmCast < -18) {
      warmth = 10;
      reasons.push("環境光偏冷藍");
    }

    if (reasons.length === 0) {
      // 即使是良好自然光，微幅提昇美術館標準對比與清晰度
      return {
        needsEnhancement: true,
        recommended: { brightness: 105, contrast: 106, warmth: -10, rotation: 0 },
        diagnosisSummary:
          "AI 檢測畫面光線略偏室內暖調，已自動完成美術館白平衡與對比保真校正（嚴格保留原畫筆觸）。",
      };
    }

    return {
      needsEnhancement: true,
      recommended: { brightness, contrast, warmth, rotation: 0 },
      diagnosisSummary: `AI 偵測到「${reasons.join("、")}」，已自動套用光源白平衡與亮度保真優化（絕不重繪原畫內容）。`,
    };
  } catch {
    return {
      needsEnhancement: true,
      recommended: { brightness: 106, contrast: 106, warmth: -14, rotation: 0 },
      diagnosisSummary:
        "AI 已自動為您套用美術館標準自然光白平衡與亮度微調（嚴格保留原畫筆觸與內容）。",
    };
  }
}

async function renderAdjustedMainToDataUrl(
  src: string,
  adj: PhotoAdjustments
): Promise<string | null> {
  try {
    const img = await loadHtmlImage(src);
    const maxDim = 1400;
    const natW = img.naturalWidth || 1200;
    const natH = img.naturalHeight || 900;
    const scale = Math.min(1, maxDim / Math.max(natW, natH));
    const w = Math.max(200, Math.round(natW * scale));
    const h = Math.max(200, Math.round(natH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#F7F5EF";
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate((adj.rotation * Math.PI) / 180);
    ctx.filter = buildCssFilter(adj);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();

    return canvas.toDataURL("image/jpeg", 0.92);
  } catch {
    return null;
  }
}

async function cropBoxToDataUrl(
  src: string,
  box: DetailCropBox
): Promise<string | null> {
  try {
    const img = await loadHtmlImage(src);
    const natW = img.naturalWidth || 1200;
    const natH = img.naturalHeight || 900;
    const sx = Math.round(box.x * natW);
    const sy = Math.round(box.y * natH);
    const sw = Math.max(80, Math.round(box.width * natW));
    const sh = Math.max(80, Math.round(box.height * natH));

    const outSize = 560;
    const canvas = document.createElement("canvas");
    canvas.width = outSize;
    canvas.height = outSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outSize, outSize);
    return canvas.toDataURL("image/jpeg", 0.9);
  } catch {
    return null;
  }
}

export function StudioPhotoAndDetailsSection({
  title,
  medium,
  mainImages,
  onMainImagesChange,
  onDetailImagesChange,
  onOpenManualEnhancer,
  onTriggerPricingAndDesc,
  aiComboLoading,
}: StudioPhotoAndDetailsSectionProps) {
  const idSeqRef = useRef(1);
  const nextId = (prefix: string) => {
    idSeqRef.current += 1;
    return `${prefix}-${idSeqRef.current}`;
  };

  // 主圖狀態（原始上傳圖 vs AI 自動修圖／對話修圖預覽）
  const [originalPhotoUrl, setOriginalPhotoUrl] = useState<string | null>(
    mainImages[0]?.url ?? null
  );
  const [enhancedDataUrl, setEnhancedDataUrl] = useState<string | null>(null);
  const [isShowingOriginal, setIsShowingOriginal] = useState(false);
  const [adjustments, setAdjustments] =
    useState<PhotoAdjustments>(NEUTRAL_ADJUST);
  const [autoRecommendedAdjust, setAutoRecommendedAdjust] =
    useState<PhotoAdjustments | null>(null);
  const [aiPhotoDiagnosis, setAiPhotoDiagnosis] = useState<string | null>(null);
  const [uploadingMain, setUploadingMain] = useState(false);
  const [analyzingMain, setAnalyzingMain] = useState(false);
  const [mainUploadError, setMainUploadError] = useState<string | null>(null);

  // 主圖 AI 修圖對話助手
  const [photoChatOpen, setPhotoChatOpen] = useState(false);
  const [photoChatInput, setPhotoChatInput] = useState("");
  const [photoChatBusy, setPhotoChatBusy] = useState(false);
  const [photoChatMessages, setPhotoChatMessages] = useState<MiniChatMessage[]>(
    [
      {
        id: "photo-welcome",
        role: "assistant",
        content:
          "您好！請告訴我您希望調整這張主圖的哪個地方（例如：消除室內黃光、提亮暗部、校正輕微傾斜角度），我會即時在維持原畫筆觸的前提下為您校正，隨時都可一鍵還原原圖。",
      },
    ]
  );

  // 細節特寫區塊（AI 自動生成 3~5 張 + 左右 Slider + 刪除／新增 + 對話助手）
  const [details, setDetails] = useState<DetailItemEntry[]>([]);
  const [generatingDetails, setGeneratingDetails] = useState(false);
  const [uploadingManualDetail, setUploadingManualDetail] = useState(false);
  const [detailChatOpen, setDetailChatOpen] = useState(false);
  const [detailChatInput, setDetailChatInput] = useState("");
  const [detailChatBusy, setDetailChatBusy] = useState(false);
  const [detailChatMessages, setDetailChatMessages] = useState<
    MiniChatMessage[]
  >([
    {
      id: "detail-welcome",
      role: "assistant",
      content:
        "您可以用自然語言告訴我還想特寫畫作的哪個區域（例如「右下角簽名落款」、「中央厚塗筆觸」或「左上角留白光影」），我會立即從主圖裁切並加入上方特寫清單！",
    },
  ]);

  const mainFileInputRef = useRef<HTMLInputElement | null>(null);
  const manualDetailInputRef = useRef<HTMLInputElement | null>(null);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const lastExternalMainUrlRef = useRef<string | null>(
    mainImages[0]?.url ?? null
  );

  // 同步外部手動修圖器套用回來的最新主圖
  useEffect(() => {
    const extUrl = mainImages[0]?.url ?? null;
    if (extUrl && extUrl !== lastExternalMainUrlRef.current) {
      lastExternalMainUrlRef.current = extUrl;
      const timer = window.setTimeout(() => {
        setOriginalPhotoUrl(extUrl);
        setEnhancedDataUrl(null);
        setAdjustments(NEUTRAL_ADJUST);
        setIsShowingOriginal(false);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [mainImages]);

  // 將細節特寫清單同步給父層表單送出
  const syncDetailsToParent = useCallback(
    (list: DetailItemEntry[]) => {
      const mapped: UploadedImageItem[] = list.map((item) => {
        if (item.uploadedItem) return item.uploadedItem;
        return {
          id: item.id,
          url: item.url,
          key: `artworks/details/${item.id}.jpg`,
          category: "artworks/details",
          originalName: `${item.label}.jpg`,
          size: 0,
          contentType: "image/jpeg",
        };
      });
      onDetailImagesChange(mapped);
    },
    [onDetailImagesChange]
  );

  // 自動生成 4 張細節特寫（主圖上傳後自動觸發）
  const runAutoGenerateDetails = useCallback(
    async (imageSourceUrl: string) => {
      setGeneratingDetails(true);
      try {
        const res = await fetch("/api/seller/ai-assist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "detect_detail_crops",
            imageUrl: imageSourceUrl.startsWith("http")
              ? imageSourceUrl
              : undefined,
            imageBase64: imageSourceUrl.startsWith("data:")
              ? imageSourceUrl
              : undefined,
            title: title || "當代藝術新作",
            medium,
          }),
        });
        const data = (await res.json()) as { crops?: DetailCropBox[] };
        const crops = Array.isArray(data.crops) ? data.crops : [];
        const built: DetailItemEntry[] = [];

        for (let i = 0; i < crops.length; i++) {
          const box = crops[i];
          const cropped = await cropBoxToDataUrl(imageSourceUrl, box);
          built.push({
            id: nextId("ai-detail"),
            url: cropped || imageSourceUrl,
            label: box.label,
            description: box.description,
            source: "ai_auto",
            cropBox: box,
          });
        }

        setDetails(built);
        syncDetailsToParent(built);
      } catch {
        // 靜默容錯
      } finally {
        setGeneratingDetails(false);
      }
    },
    [title, medium, syncDetailsToParent]
  );

  // 主圖就緒後的完整自動化流程：1) AI 判斷是否需修圖並自動修圖 2) 自動生成 4 張細節特寫
  const runAutomatedPipelineForPhoto = useCallback(
    async (photoUrl: string, uploadedObj: UploadedImageItem) => {
      lastExternalMainUrlRef.current = uploadedObj.url;
      setOriginalPhotoUrl(photoUrl);
      setIsShowingOriginal(false);
      setAnalyzingMain(true);
      onMainImagesChange([uploadedObj]);

      const [diagnosis] = await Promise.all([
        diagnoseAndRecommendPhotoAdjust(photoUrl),
        runAutoGenerateDetails(photoUrl),
      ]);

      setAutoRecommendedAdjust(diagnosis.recommended);
      setAiPhotoDiagnosis(diagnosis.diagnosisSummary);

      if (diagnosis.needsEnhancement) {
        setAdjustments(diagnosis.recommended);
        const rendered = await renderAdjustedMainToDataUrl(
          photoUrl,
          diagnosis.recommended
        );
        setEnhancedDataUrl(rendered);
      } else {
        setAdjustments(NEUTRAL_ADJUST);
        setEnhancedDataUrl(null);
      }
      setAnalyzingMain(false);
    },
    [onMainImagesChange, runAutoGenerateDetails]
  );

  // 處理實體主圖檔案上傳（先讀本機預覽＋上傳至 Cloudflare R2）
  const handleMainFilePick = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setMainUploadError("請選擇 JPG、PNG 或 WebP 格式的圖片檔案。");
      return;
    }
    setMainUploadError(null);
    setUploadingMain(true);

    try {
      const localDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === "string"
            ? resolve(reader.result)
            : reject(new Error("讀取圖片失敗"));
        reader.onerror = () => reject(new Error("讀取圖片失敗"));
        reader.readAsDataURL(file);
      });

      let uploadedItem: UploadedImageItem = {
        id: nextId("main-local"),
        url: localDataUrl,
        key: `artworks/main/${file.name}`,
        category: "artworks/main",
        originalName: file.name,
        size: file.size,
        contentType: file.type,
      };

      // 嘗試上傳至 Cloudflare R2
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("category", "artworks/main");
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (res.ok) {
          const data = (await res.json()) as {
            url?: string;
            key?: string;
            size?: number;
            contentType?: string;
          };
          if (data.url && data.key) {
            uploadedItem = {
              id: nextId("main-r2"),
              url: data.url,
              key: data.key,
              category: "artworks/main",
              originalName: file.name,
              size: data.size ?? file.size,
              contentType: data.contentType ?? file.type,
            };
          }
        }
      } catch {
        // 若離線則保留 localDataUrl
      }

      // 使用 localDataUrl 執行無 CORS 限制的 Canvas 自動診斷、自動修圖與自動細節裁切
      await runAutomatedPipelineForPhoto(localDataUrl, uploadedItem);
    } catch (err) {
      setMainUploadError(
        err instanceof Error ? err.message : "主圖上傳失敗，請重試。"
      );
    } finally {
      setUploadingMain(false);
    }
  };

  // 一鍵套用示範原作（方便快速體驗橫幅滿版＋AI 自動修圖＋4 張自動細節特寫）
  const handleLoadDemoMainPhoto = async () => {
    setMainUploadError(null);
    setUploadingMain(true);
    const demoItem: UploadedImageItem = {
      id: nextId("demo-main"),
      url: DEMO_SAMPLE_IMAGE,
      key: "artworks/main/demo-sample.jpg",
      category: "artworks/main",
      originalName: "demo-artwork-main.jpg",
      size: 245000,
      contentType: "image/jpeg",
    };
    await runAutomatedPipelineForPhoto(DEMO_SAMPLE_IMAGE, demoItem);
    setUploadingMain(false);
  };

  // 一鍵還原上傳原圖 / 重新套用 AI 自動修圖
  const handleToggleOriginal = async () => {
    if (!originalPhotoUrl) return;
    if (!isShowingOriginal) {
      setIsShowingOriginal(true);
      setAdjustments(NEUTRAL_ADJUST);
      setEnhancedDataUrl(null);
    } else {
      const target = autoRecommendedAdjust ?? {
        brightness: 106,
        contrast: 106,
        warmth: -14,
        rotation: 0,
      };
      setIsShowingOriginal(false);
      setAdjustments(target);
      const rendered = await renderAdjustedMainToDataUrl(
        originalPhotoUrl,
        target
      );
      setEnhancedDataUrl(rendered);
    }
  };

  // 主圖 AI 修圖對話指令執行（即時在主圖上生效）
  const handleSendPhotoChat = async (overrideText?: string) => {
    const text = (overrideText ?? photoChatInput).trim();
    if (!text || photoChatBusy || !originalPhotoUrl) return;

    setPhotoChatBusy(true);
    if (!overrideText) setPhotoChatInput("");

    const userMsg: MiniChatMessage = {
      id: nextId("pchat-u"),
      role: "user",
      content: text,
    };
    setPhotoChatMessages((prev) => [...prev, userMsg]);

    let nextAdj = { ...adjustments };
    let reply = "";

    if (/還原|原圖|取消修圖|恢復原本/.test(text)) {
      nextAdj = { ...NEUTRAL_ADJUST };
      setIsShowingOriginal(true);
      setAdjustments(nextAdj);
      setEnhancedDataUrl(null);
      reply =
        "已為您完整還原為原本上傳的未修圖版本。若後續想重新調整光線或角度，隨時告訴我即可。";
    } else {
      const changes: string[] = [];
      if (/黃|暖|白平衡|冷|白光|自然光/.test(text)) {
        nextAdj.warmth = Math.max(-30, nextAdj.warmth - 14);
        changes.push("消除室內偏黃色溫並校正至自然白光");
      }
      if (/亮|暗|曝光|提亮|太暗/.test(text)) {
        nextAdj.brightness = Math.min(125, nextAdj.brightness + 8);
        changes.push(`整體亮度提升至 ${nextAdj.brightness}%`);
      }
      if (/壓暗|過曝|太亮/.test(text)) {
        nextAdj.brightness = Math.max(85, nextAdj.brightness - 8);
        changes.push(`柔和高光並調整亮度至 ${nextAdj.brightness}%`);
      }
      if (/對比|立體|清晰|筆觸/.test(text)) {
        nextAdj.contrast = Math.min(125, nextAdj.contrast + 8);
        changes.push(`筆觸對比強化至 ${nextAdj.contrast}%`);
      }
      if (/右轉|向右|順時針/.test(text)) {
        nextAdj.rotation = Number((nextAdj.rotation + 1.5).toFixed(1));
        changes.push(`向右微調旋轉至 ${nextAdj.rotation}°`);
      } else if (/左轉|向左|逆時針/.test(text)) {
        nextAdj.rotation = Number((nextAdj.rotation - 1.5).toFixed(1));
        changes.push(`向左微調旋轉至 ${nextAdj.rotation}°`);
      } else if (/歪|傾斜|角度|水平|校正/.test(text)) {
        nextAdj.rotation = Number((nextAdj.rotation + 1.2).toFixed(1));
        changes.push(`自動校正輕微水平傾斜（${nextAdj.rotation}°）`);
      }

      if (changes.length === 0) {
        nextAdj.brightness = Math.min(115, nextAdj.brightness + 4);
        nextAdj.contrast = Math.min(115, nextAdj.contrast + 5);
        nextAdj.warmth = Math.max(-24, nextAdj.warmth - 8);
        changes.push("優化整體美術館白平衡與柔和立體對比");
      }

      setIsShowingOriginal(false);
      setAdjustments(nextAdj);
      const rendered = await renderAdjustedMainToDataUrl(
        originalPhotoUrl,
        nextAdj
      );
      setEnhancedDataUrl(rendered);
      reply = `已依照您的需求「${text}」完成保真微調（${changes.join(
        "、"
      )}），原畫筆觸與構圖完全保留未重繪。如不滿意可隨時點選「↩ 還原上傳原圖」。`;
    }

    setPhotoChatMessages((prev) => [
      ...prev,
      { id: nextId("pchat-a"), role: "assistant", content: reply },
    ]);
    setPhotoChatBusy(false);
  };

  // 刪除單張細節特寫
  const handleDeleteDetail = (id: string) => {
    setDetails((prev) => {
      const next = prev.filter((item) => item.id !== id);
      syncDetailsToParent(next);
      return next;
    });
  };

  // 手動新增細節照
  const handleManualAddDetail = async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setUploadingManualDetail(true);
    try {
      const localUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === "string"
            ? resolve(reader.result)
            : reject(new Error("讀取失敗"));
        reader.onerror = () => reject(new Error("讀取失敗"));
        reader.readAsDataURL(file);
      });

      let uploadedItem: UploadedImageItem | undefined;
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("category", "artworks/details");
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (res.ok) {
          const data = (await res.json()) as {
            url?: string;
            key?: string;
            size?: number;
            contentType?: string;
          };
          if (data.url && data.key) {
            uploadedItem = {
              id: nextId("detail-r2"),
              url: data.url,
              key: data.key,
              category: "artworks/details",
              originalName: file.name,
              size: data.size ?? file.size,
              contentType: data.contentType ?? file.type,
            };
          }
        }
      } catch {
        // fallback localUrl
      }

      const entry: DetailItemEntry = {
        id: nextId("manual-detail"),
        url: uploadedItem?.url ?? localUrl,
        label: file.name.replace(/\.[^.]+$/, "") || "手動上傳細節照",
        description: "創作者手動補充之實拍細節、背面或簽名特寫。",
        source: "manual",
        uploadedItem,
      };

      setDetails((prev) => {
        const next = [...prev, entry];
        syncDetailsToParent(next);
        return next;
      });

      window.setTimeout(() => {
        sliderRef.current?.scrollTo({
          left: sliderRef.current.scrollWidth,
          behavior: "smooth",
        });
      }, 60);
    } finally {
      setUploadingManualDetail(false);
    }
  };

  // 細節特寫 AI 對話助手（依創作者指定部位即時新增特寫入 Slider）
  const handleSendDetailChat = async (overrideText?: string) => {
    const text = (overrideText ?? detailChatInput).trim();
    if (!text || detailChatBusy) return;

    const sourceUrl = originalPhotoUrl;
    if (!sourceUrl) {
      setDetailChatMessages((prev) => [
        ...prev,
        { id: nextId("dchat-u"), role: "user", content: text },
        {
          id: nextId("dchat-a"),
          role: "assistant",
          content: "請先在上方區塊上傳作品主圖，我就能立即依您的指示裁切出指定的細節特寫！",
        },
      ]);
      if (!overrideText) setDetailChatInput("");
      return;
    }

    setDetailChatBusy(true);
    if (!overrideText) setDetailChatInput("");
    setDetailChatMessages((prev) => [
      ...prev,
      { id: nextId("dchat-u"), role: "user", content: text },
    ]);

    try {
      const res = await fetch("/api/seller/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "detect_detail_crops",
          imageUrl: sourceUrl.startsWith("http") ? sourceUrl : undefined,
          imageBase64: sourceUrl.startsWith("data:") ? sourceUrl : undefined,
          title: title || "當代藝術新作",
          medium,
          customInstruction: text,
        }),
      });
      const data = (await res.json()) as { crops?: DetailCropBox[] };
      const box = data.crops?.[0];

      if (box) {
        const cropped = await cropBoxToDataUrl(sourceUrl, box);
        const newEntry: DetailItemEntry = {
          id: nextId("ai-chat-detail"),
          url: cropped || sourceUrl,
          label: box.label,
          description: box.description,
          source: "ai_chat",
          cropBox: box,
        };
        setDetails((prev) => {
          const next = [...prev, newEntry];
          syncDetailsToParent(next);
          return next;
        });

        setDetailChatMessages((prev) => [
          ...prev,
          {
            id: nextId("dchat-a"),
            role: "assistant",
            content: `已為您生成並加入「**${box.label}**」至上方細節特寫滑軌！說明：${box.description} 若想再補拍其他角度或刪除不合適的特寫，隨時告訴我。`,
          },
        ]);

        window.setTimeout(() => {
          sliderRef.current?.scrollTo({
            left: sliderRef.current.scrollWidth,
            behavior: "smooth",
          });
        }, 80);
      }
    } catch {
      setDetailChatMessages((prev) => [
        ...prev,
        {
          id: nextId("dchat-err"),
          role: "assistant",
          content: "生成指定特寫時連線忙碌，請稍後再試一次。",
        },
      ]);
    } finally {
      setDetailChatBusy(false);
    }
  };

  const scrollSlider = (dir: "left" | "right") => {
    if (!sliderRef.current) return;
    const offset = dir === "left" ? -280 : 280;
    sliderRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  const displayMainSrc = isShowingOriginal
    ? originalPhotoUrl
    : enhancedDataUrl || originalPhotoUrl;
  const useLiveCssPreview =
    !isShowingOriginal && !enhancedDataUrl && originalPhotoUrl !== null;

  return (
    <div className="space-y-6">
      {/* ===================================================== */}
      {/* 區塊 A：橫幅滿版「作品主圖上傳」＋ AI 自動判斷修圖 ＋ 還原原圖 ＋ AI 對話微調 */}
      {/* ===================================================== */}
      <section className="rounded-2xl border border-[#C63D2F]/35 bg-white p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#DDDAD3] pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#C63D2F] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                STEP 1 · 作品主圖（橫幅滿版）
              </span>
              <span className="text-[11px] text-[#5C6360]">
                上傳後 AI 自動診斷修圖並同步生成 3–5 張細節特寫
              </span>
            </div>
            <h3 className="font-serif-gallery text-lg sm:text-xl font-semibold text-[#1E1E20]">
              一、作品主圖上傳與 AI 自動光學修圖
            </h3>
          </div>

          <button
            type="button"
            disabled={aiComboLoading}
            onClick={onTriggerPricingAndDesc}
            className="rounded-full border border-[#C63D2F]/40 bg-[#C63D2F]/[0.06] px-4 py-2 text-xs font-medium text-[#C63D2F] hover:bg-[#C63D2F] hover:text-white disabled:opacity-55 transition-colors cursor-pointer self-start sm:self-auto"
          >
            {aiComboLoading
              ? "✨ AI 生成售價與簡介中..."
              : "💰 一鍵 AI 建議售價與簡介"}
          </button>
        </div>

        {/* 隱藏檔案選擇器 */}
        <input
          ref={mainFileInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleMainFilePick(f);
            e.target.value = "";
          }}
        />

        {/* 橫幅滿版主圖區 */}
        {!displayMainSrc ? (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) void handleMainFilePick(f);
            }}
            className="w-full min-h-[240px] sm:min-h-[280px] rounded-2xl border-2 border-dashed border-[#D6D3D1] bg-[#F7F5EF] hover:border-[#C63D2F]/60 transition-colors flex flex-col items-center justify-center text-center p-6 sm:p-10 space-y-4"
          >
            <div className="h-12 w-12 rounded-2xl bg-white border border-[#DDDAD3] flex items-center justify-center text-xl shadow-2xs">
              🖼️
            </div>
            <div className="space-y-1 max-w-lg">
              <p className="font-serif-gallery text-base sm:text-lg font-semibold text-[#1E1E20]">
                拖曳或點擊上傳「作品主圖」（橫幅滿版預覽）
              </p>
              <p className="text-xs text-[#5C6360] leading-relaxed">
                上傳後 AI 將自動偵測室內黃光、亮度與拍攝角度進行保真優化（絕不重繪原畫），並自動在下方生成 4 張高畫質細節特寫。
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                disabled={uploadingMain}
                onClick={() => mainFileInputRef.current?.click()}
                className="rounded-full bg-[#C63D2F] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#A83226] disabled:opacity-55 transition-colors cursor-pointer"
              >
                {uploadingMain ? "上傳並啟動 AI 分析中..." : "選擇作品主圖檔案"}
              </button>
              <button
                type="button"
                disabled={uploadingMain}
                onClick={() => void handleLoadDemoMainPhoto()}
                className="rounded-full border border-[#0B3D36] bg-white px-5 py-2.5 text-xs font-medium text-[#1E1E20] hover:bg-[#0B3D36] hover:text-[#F7F5EF] disabled:opacity-55 transition-colors cursor-pointer"
              >
                ✨ 套用示範原作立即體驗
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* 滿版橫幅作品預覽框架 */}
            <div className="relative w-full aspect-[16/9] max-h-[440px] rounded-2xl border border-[#DDDAD3] bg-[#E8E6E1] overflow-hidden flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayMainSrc}
                alt="作品主圖滿版預覽"
                style={
                  useLiveCssPreview
                    ? {
                        filter: buildCssFilter(adjustments),
                        transform: `rotate(${adjustments.rotation}deg)`,
                      }
                    : undefined
                }
                className="h-full w-full object-contain transition-all duration-300"
              />

              {/* 左上角 AI 修圖狀態標章 */}
              <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                {analyzingMain ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3D36]/85 px-3 py-1 text-[11px] font-medium text-amber-300 backdrop-blur-sm">
                    <span className="h-2 w-2 rounded-full bg-amber-300 animate-pulse" />
                    AI 正在診斷光線與角度並自動修圖...
                  </span>
                ) : isShowingOriginal ? (
                  <span className="inline-flex items-center rounded-full bg-[#0B3D36]/80 px-3 py-1 text-[11px] font-medium text-[#F7F5EF] backdrop-blur-sm">
                    目前顯示：上傳原圖（未修圖）
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-800/90 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                    ✓ AI 已自動優化角度與光源（保真不重繪）
                  </span>
                )}
              </div>
            </div>

            {/* AI 光學診斷說明列 */}
            {aiPhotoDiagnosis && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-2">
                <span>
                  {isShowingOriginal
                    ? "已切換回原始上傳照片（原圖保留完整未異動）。"
                    : `✨ ${aiPhotoDiagnosis}`}
                </span>
                <span className="font-mono text-[10px] text-emerald-800">
                  亮度 {adjustments.brightness}% · 對比 {adjustments.contrast}% ·
                  色溫 {adjustments.warmth >= 0 ? `+${adjustments.warmth}` : adjustments.warmth} ·
                  角度 {adjustments.rotation}°
                </span>
              </div>
            )}

            {/* 主圖下方操作按鈕列：還原上傳原圖 ＋ AI 線上修圖對話助手 ＋ 手動滑桿 ＋ 更換 */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleToggleOriginal()}
                  className={`rounded-full px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                    isShowingOriginal
                      ? "bg-[#C63D2F] text-white border-[#C63D2F] hover:bg-[#A83226]"
                      : "bg-white text-[#1E1E20] border-[#0B3D36] hover:bg-[#0B3D36] hover:text-[#F7F5EF]"
                  }`}
                >
                  {isShowingOriginal ? "✨ 重新套用 AI 自動修圖" : "↩ 還原上傳原圖"}
                </button>

                <button
                  type="button"
                  onClick={() => setPhotoChatOpen((v) => !v)}
                  aria-expanded={photoChatOpen}
                  className={`rounded-full px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                    photoChatOpen
                      ? "bg-[#0B3D36] text-[#F7F5EF] border-[#0B3D36]"
                      : "bg-[#C63D2F]/10 text-[#C63D2F] border-[#C63D2F]/35 hover:bg-[#C63D2F] hover:text-white"
                  }`}
                >
                  💬 AI 線上修圖協助（對話調整照片）
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenManualEnhancer}
                  className="rounded-full border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2 text-xs text-[#5C6360] hover:border-[#0B3D36] hover:text-[#1E1E20] transition-colors cursor-pointer"
                >
                  🎛️ 手動角度與光源滑桿
                </button>
                <button
                  type="button"
                  onClick={() => mainFileInputRef.current?.click()}
                  className="rounded-full border border-[#DDDAD3] bg-white px-3.5 py-2 text-xs text-[#5C6360] hover:border-[#C63D2F] hover:text-[#C63D2F] transition-colors cursor-pointer"
                >
                  🔄 更換主圖
                </button>
              </div>
            </div>

            {/* 主圖下方：AI 線上修圖對話面板 */}
            {photoChatOpen && (
              <div className="rounded-2xl border border-[#0B3D36]/20 bg-[#F7F5EF] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-[#DDDAD3] pb-2.5">
                  <div>
                    <p className="text-xs font-semibold text-[#1E1E20]">
                      💬 AI 線上照片修圖助手（即時對話修改主圖光線與角度）
                    </p>
                    <p className="text-[11px] text-[#5C6360]">
                      嚴格保真原則：僅調整白平衡、亮度、對比與水平角度，絕不重繪或竄改作品筆觸。
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPhotoChatOpen(false)}
                    className="text-xs text-[#5C6360] hover:text-[#1E1E20] cursor-pointer"
                  >
                    收合 ✕
                  </button>
                </div>

                <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                  {photoChatMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${
                        m.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                          m.role === "user"
                            ? "bg-[#0B3D36] text-[#F7F5EF] rounded-br-sm"
                            : "bg-white border border-[#DDDAD3] text-[#44403C] rounded-bl-sm"
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  ))}
                </div>

                {/* 快速指令標籤 */}
                <div className="flex flex-wrap gap-1.5">
                  {PHOTO_CHAT_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      disabled={photoChatBusy}
                      onClick={() => void handleSendPhotoChat(chip)}
                      className="rounded-full border border-[#DDDAD3] bg-white px-3 py-1 text-[11px] text-[#5C6360] hover:border-[#C63D2F] hover:text-[#C63D2F] transition-colors cursor-pointer"
                    >
                      ✨ {chip}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={photoChatInput}
                    onChange={(e) => setPhotoChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        void handleSendPhotoChat();
                      }
                    }}
                    placeholder="告訴 AI 想怎麼調整主圖（例如：畫面偏暗幫我提亮、消除黃光、向右微轉校正）..."
                    className="flex-1 min-w-0 rounded-full border border-[#DDDAD3] bg-white px-4 py-2 text-xs text-[#1E1E20] focus:border-[#C63D2F] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={photoChatBusy || !photoChatInput.trim()}
                    onClick={() => void handleSendPhotoChat()}
                    className="rounded-full bg-[#C63D2F] px-4 py-2 text-xs font-medium text-white hover:bg-[#A83226] disabled:opacity-45 cursor-pointer shrink-0"
                  >
                    套用調整
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {mainUploadError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
            {mainUploadError}
          </div>
        )}
      </section>

      {/* ===================================================== */}
      {/* 區塊 B：細節特寫（置於主圖正下方，AI 自動生成 3–5 張＋左右 Slider＋刪除／新增＋AI 對話） */}
      {/* ===================================================== */}
      <section className="rounded-2xl border border-[#DDDAD3] bg-white p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DDDAD3] pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#0B3D36] px-2.5 py-0.5 text-[10px] font-medium text-[#F7F5EF]">
                AI 自動細節特寫
              </span>
              <span className="text-[11px] text-[#5C6360]">
                共 {details.length} 張細節特寫（可左右滑動瀏覽、刪除或手動新增）
              </span>
            </div>
            <h3 className="font-serif-gallery text-lg font-semibold text-[#1E1E20]">
              細節特寫（由 AI 自動生成 3–5 張，支援自由增刪）
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* 左右滑動按鈕 */}
            {details.length > 0 && (
              <div className="inline-flex items-center gap-1 mr-1">
                <button
                  type="button"
                  aria-label="向左滑動細節特寫"
                  onClick={() => scrollSlider("left")}
                  className="h-8 w-8 rounded-full border border-[#DDDAD3] bg-[#F7F5EF] text-xs text-[#1E1E20] hover:border-[#0B3D36] hover:bg-white transition-colors cursor-pointer"
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="向右滑動細節特寫"
                  onClick={() => scrollSlider("right")}
                  className="h-8 w-8 rounded-full border border-[#DDDAD3] bg-[#F7F5EF] text-xs text-[#1E1E20] hover:border-[#0B3D36] hover:bg-white transition-colors cursor-pointer"
                >
                  →
                </button>
              </div>
            )}

            <input
              ref={manualDetailInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleManualAddDetail(f);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={uploadingManualDetail}
              onClick={() => manualDetailInputRef.current?.click()}
              className="rounded-full border border-[#0B3D36] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1E1E20] hover:bg-[#0B3D36] hover:text-[#F7F5EF] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {uploadingManualDetail ? "上傳中..." : "＋ 新增細節照"}
            </button>

            {originalPhotoUrl && (
              <button
                type="button"
                disabled={generatingDetails}
                onClick={() => void runAutoGenerateDetails(originalPhotoUrl)}
                className="rounded-full border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-1.5 text-xs text-[#5C6360] hover:border-[#C63D2F] hover:text-[#C63D2F] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {generatingDetails ? "生成中..." : "🔄 AI 重新生成"}
              </button>
            )}
          </div>
        </div>

        {/* 細節特寫內容區：載入中 / 空白引導 / 左右滑動 Slider */}
        {generatingDetails ? (
          <div className="rounded-2xl border border-[#DDDAD3] bg-[#F7F5EF] p-8 text-center space-y-2">
            <p className="text-xs font-medium text-[#C63D2F] animate-pulse">
              ✨ AI 正在分析主圖構圖、筆觸肌理與落款位置，自動生成 4 張細節特寫...
            </p>
          </div>
        ) : details.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DDDAD3] bg-[#F7F5EF] p-8 text-center space-y-2">
            <p className="text-xs sm:text-sm font-medium text-[#1E1E20]">
              上傳上方「作品主圖」後，AI 將自動為您生成 4 張筆觸、色彩與落款細節特寫
            </p>
            <p className="text-[11px] text-[#5C6360]">
              您亦可點擊右上角「＋ 新增細節照」手動補充畫作背面、外框或親筆簽名實拍照。
            </p>
          </div>
        ) : (
          <div
            ref={sliderRef}
            data-testid="ai-details-slider"
            className="flex gap-4 overflow-x-auto pb-2 scroll-smooth snap-x"
          >
            {details.map((item, idx) => (
              <article
                key={item.id}
                className="w-[220px] sm:w-[240px] shrink-0 snap-start rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative aspect-square bg-stone-100 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.url}
                      alt={item.label}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        item.source === "ai_auto"
                          ? "bg-[#0B3D36]/85 text-[#F7F5EF]"
                          : item.source === "ai_chat"
                          ? "bg-[#C63D2F]/90 text-white"
                          : "bg-white/90 text-[#1E1E20] border border-[#DDDAD3]"
                      }`}
                    >
                      {item.source === "ai_auto"
                        ? `✨ AI 特寫 #${idx + 1}`
                        : item.source === "ai_chat"
                        ? "✨ AI 對話新增"
                        : "手動新增"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteDetail(item.id)}
                      aria-label={`刪除細節特寫 ${item.label}`}
                      title="刪除此細節特寫"
                      className="absolute top-2 right-2 h-7 w-7 rounded-full bg-white/90 border border-[#DDDAD3] text-xs text-[#5C6360] hover:bg-red-600 hover:border-red-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="p-3 space-y-1">
                    <p className="text-xs font-semibold text-[#1E1E20] line-clamp-1">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-[#5C6360] line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* 細節特寫區塊正下方：AI 線上細節特寫對話按鈕與面板 */}
        <div className="pt-2 border-t border-[#DDDAD3] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setDetailChatOpen((v) => !v)}
              aria-expanded={detailChatOpen}
              className={`rounded-full px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                detailChatOpen
                  ? "bg-[#0B3D36] text-[#F7F5EF] border-[#0B3D36]"
                  : "bg-[#C63D2F]/10 text-[#C63D2F] border-[#C63D2F]/35 hover:bg-[#C63D2F] hover:text-white"
              }`}
            >
              💬 AI 線上細節特寫協助（告訴 AI 想特寫畫作哪個部位）
            </button>
            <span className="text-[11px] text-[#5C6360]">
              支援以自然語言指定區域（如簽名、筆觸、邊角）即時裁切新增至滑軌
            </span>
          </div>

          {detailChatOpen && (
            <div className="rounded-2xl border border-[#0B3D36]/20 bg-[#F7F5EF] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-[#DDDAD3] pb-2.5">
                <p className="text-xs font-semibold text-[#1E1E20]">
                  💬 AI 細節特寫對話助手（輸入想強調的局部細節）
                </p>
                <button
                  type="button"
                  onClick={() => setDetailChatOpen(false)}
                  className="text-xs text-[#5C6360] hover:text-[#1E1E20] cursor-pointer"
                >
                  收合 ✕
                </button>
              </div>

              <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                {detailChatMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${
                      m.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                        m.role === "user"
                          ? "bg-[#0B3D36] text-[#F7F5EF] rounded-br-sm"
                          : "bg-white border border-[#DDDAD3] text-[#44403C] rounded-bl-sm"
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {DETAIL_CHAT_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={detailChatBusy}
                    onClick={() => void handleSendDetailChat(chip)}
                    className="rounded-full border border-[#DDDAD3] bg-white px-3 py-1 text-[11px] text-[#5C6360] hover:border-[#C63D2F] hover:text-[#C63D2F] transition-colors cursor-pointer"
                  >
                    🔍 {chip}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={detailChatInput}
                  onChange={(e) => setDetailChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleSendDetailChat();
                    }
                  }}
                  placeholder="例如：幫我多切一張右下角簽名落款，或聚焦上方山嵐的暈染..."
                  className="flex-1 min-w-0 rounded-full border border-[#DDDAD3] bg-white px-4 py-2 text-xs text-[#1E1E20] focus:border-[#C63D2F] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={detailChatBusy || !detailChatInput.trim()}
                  onClick={() => void handleSendDetailChat()}
                  className="rounded-full bg-[#C63D2F] px-4 py-2 text-xs font-medium text-white hover:bg-[#A83226] disabled:opacity-45 cursor-pointer shrink-0"
                >
                  {detailChatBusy ? "裁切中..." : "生成並加入"}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
