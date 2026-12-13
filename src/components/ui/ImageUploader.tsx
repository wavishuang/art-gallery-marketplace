"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import type { UploadCategory } from "@/lib/r2";

export interface UploadedImageItem {
  id: string;
  url: string;
  key: string;
  category: UploadCategory;
  originalName: string;
  size: number;
  contentType: string;
}

interface PendingUploadItem {
  id: string;
  previewUrl: string;
  originalName: string;
  size: number;
  progress: number;
  status: "uploading" | "done" | "error";
  errorMessage?: string;
  uploaded?: UploadedImageItem;
}

export interface ImageUploaderProps {
  category: UploadCategory;
  artworkId?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
  label?: string;
  helperText?: string;
  checklist?: string[];
  initialImages?: UploadedImageItem[];
  onChange?: (images: UploadedImageItem[]) => void;
}

const ACCEPTED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

const CATEGORY_PRESETS: Record<
  UploadCategory,
  {
    badge: string;
    title: string;
    hint: string;
    checklist: string[];
  }
> = {
  "artworks/main": {
    badge: "主視覺原圖",
    title: "作品主圖上傳",
    hint: "請於均勻自然光下正面平拍，保留完整畫面與裝裱外框，系統將存於 R2 供高畫質縮放瀏覽。",
    checklist: ["正面平拍無明顯透視變形", "避免反光與陰影遮蔽"],
  },
  "artworks/details": {
    badge: "細節特寫",
    title: "作品細節圖上傳",
    hint: "可上傳多張筆觸肌理、藝術家落款簽名、畫框邊角或背面展覽標籤特寫，提升藏家信任度。",
    checklist: ["簽名與版次編號特寫", "媒材肌理與裝裱細節"],
  },
  "proofs/packaging": {
    badge: "防弊存證",
    title: "裝箱前保護存證照",
    hint: "出貨或退租換畫前請拍攝作品正面、四邊防撞護角、氣泡布包覆與封箱外觀，作為物流爭議依據。",
    checklist: ["封箱前畫作完整品況", "四邊護角與外箱封條"],
  },
  "relist/verification": {
    badge: "二級審核",
    title: "二次展售最新實拍照",
    hint: "請拍攝畫作最新正反面實況與真品保證書 (COA) 編號同框照，供管理團隊與原始建檔紀錄比對防掉包。",
    checklist: ["最新實況正反面照", "COA 保證書編號清晰可辨"],
  },
  "b2b-spaces": {
    badge: "B2B 空間圖",
    title: "空間平面圖／牆面實拍上傳",
    hint: "上傳商業空間或住宅牆面現場照，供墨白朱青 ARTINTO 策展顧問進行比例評估與實景示意。",
    checklist: ["呈現完整牆面與周邊家具比例", "自然光或實際室內照明"],
  },
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ImageUploader({
  category,
  artworkId,
  multiple = true,
  maxFiles = 8,
  maxSizeMB = 15,
  label,
  helperText,
  checklist,
  initialImages = [],
  onChange,
}: ImageUploaderProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const preset = CATEGORY_PRESETS[category];

  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [items, setItems] = useState<PendingUploadItem[]>(() =>
    initialImages.map((img) => ({
      id: img.id,
      previewUrl: img.url,
      originalName: img.originalName,
      size: img.size,
      progress: 100,
      status: "done",
      uploaded: img,
    }))
  );

  // 追蹤本地建立的 objectURL 以便卸載時釋放記憶體
  const objectUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const notifyParent = useCallback(
    (nextItems: PendingUploadItem[]) => {
      if (!onChange) return;
      const completed = nextItems
        .filter((item) => item.status === "done" && item.uploaded)
        .map((item) => item.uploaded as UploadedImageItem);
      onChange(completed);
    },
    [onChange]
  );

  const uploadSingleFile = useCallback(
    (file: File, tempId: string) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", category);
      if (artworkId) {
        formData.append("artworkId", artworkId);
      }

      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/upload");

      xhr.upload.onprogress = (event) => {
        if (!event.lengthComputable) return;
        const percent = Math.min(
          95,
          Math.round((event.loaded / event.total) * 100)
        );
        setItems((prev) =>
          prev.map((item) =>
            item.id === tempId ? { ...item, progress: percent } : item
          )
        );
      };

      xhr.onload = () => {
        try {
          const responseData = JSON.parse(xhr.responseText || "{}") as {
            url?: string;
            key?: string;
            category?: UploadCategory;
            contentType?: string;
            size?: number;
            originalName?: string;
            error?: string;
          };

          if (xhr.status >= 200 && xhr.status < 300 && responseData.url && responseData.key) {
            const uploadedItem: UploadedImageItem = {
              id: tempId,
              url: responseData.url,
              key: responseData.key,
              category: responseData.category ?? category,
              originalName: responseData.originalName ?? file.name,
              size: responseData.size ?? file.size,
              contentType: responseData.contentType ?? file.type,
            };

            setItems((prev) => {
              const next = prev.map((item) =>
                item.id === tempId
                  ? {
                      ...item,
                      progress: 100,
                      status: "done" as const,
                      uploaded: uploadedItem,
                    }
                  : item
              );
              notifyParent(next);
              return next;
            });
          } else {
            const message =
              responseData.error || `上傳失敗（HTTP ${xhr.status}）`;
            setItems((prev) =>
              prev.map((item) =>
                item.id === tempId
                  ? { ...item, status: "error" as const, errorMessage: message }
                  : item
              )
            );
          }
        } catch {
          setItems((prev) =>
            prev.map((item) =>
              item.id === tempId
                ? {
                    ...item,
                    status: "error" as const,
                    errorMessage: "伺服器回應格式異常",
                  }
                : item
            )
          );
        }
      };

      xhr.onerror = () => {
        setItems((prev) =>
          prev.map((item) =>
            item.id === tempId
              ? {
                  ...item,
                  status: "error" as const,
                  errorMessage: "網路連線中斷，請重新上傳",
                }
              : item
          )
        );
      };

      xhr.send(formData);
    },
    [artworkId, category, notifyParent]
  );

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      setValidationError(null);

      const incoming = Array.from(fileList);
      const maxBytes = maxSizeMB * 1024 * 1024;
      const effectiveMaxFiles = multiple ? maxFiles : 1;
      const activeCount = items.filter((item) => item.status !== "error").length;

      if (multiple && activeCount + incoming.length > effectiveMaxFiles) {
        setValidationError(
          `此欄位最多僅可上傳 ${effectiveMaxFiles} 張圖片（目前已選 ${activeCount} 張）。`
        );
        return;
      }

      const validFiles: File[] = [];
      const errors: string[] = [];

      for (const file of incoming.slice(0, multiple ? incoming.length : 1)) {
        if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
          errors.push(`「${file.name}」格式不支援（僅限 JPG / PNG / WebP / AVIF）`);
          continue;
        }
        if (file.size > maxBytes) {
          errors.push(`「${file.name}」超過大小上限 ${maxSizeMB} MB`);
          continue;
        }
        validFiles.push(file);
      }

      if (errors.length > 0) {
        setValidationError(errors.join("；"));
      }

      if (validFiles.length === 0) return;

      const newPending: PendingUploadItem[] = validFiles.map((file) => {
        const previewUrl = URL.createObjectURL(file);
        objectUrlsRef.current.push(previewUrl);
        return {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          previewUrl,
          originalName: file.name,
          size: file.size,
          progress: 5,
          status: "uploading",
        };
      });

      setItems((prev) => (multiple ? [...prev, ...newPending] : newPending));

      newPending.forEach((pending, idx) => {
        uploadSingleFile(validFiles[idx], pending.id);
      });
    },
    [items, maxFiles, maxSizeMB, multiple, uploadSingleFile]
  );

  const handleRemove = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      notifyParent(next);
      return next;
    });
  };

  const handleCopyUrl = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const completedCount = items.filter((item) => item.status === "done").length;

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm">
      {/* 標題與用途標籤 */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-stone-900 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-stone-100">
              {preset.badge}
            </span>
            <span className="font-mono text-xs text-stone-400">
              {category}
            </span>
          </div>
          <h3 className="text-base font-semibold text-stone-900">
            {label ?? preset.title}
          </h3>
          <p className="text-sm text-stone-600 leading-relaxed">
            {helperText ?? preset.hint}
          </p>
        </div>

        <div className="text-xs text-stone-500 bg-stone-50 border border-stone-200 rounded-lg px-2.5 py-1.5 shrink-0">
          已完成 <span className="font-semibold text-stone-900">{completedCount}</span> /{" "}
          {multiple ? maxFiles : 1} 張
        </div>
      </div>

      {/* 拍攝指引清單 */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(checklist ?? preset.checklist).map((tip) => (
          <span
            key={tip}
            className="inline-flex items-center gap-1.5 rounded-md bg-amber-50/70 border border-amber-200/70 px-2.5 py-1 text-xs text-amber-900"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
            {tip}
          </span>
        ))}
      </div>

      {/* 拖曳上傳區 */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors cursor-pointer ${
          isDragging
            ? "border-stone-900 bg-stone-100/80"
            : "border-stone-300 bg-stone-50/60 hover:border-stone-500 hover:bg-stone-50"
        }`}
      >
        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept={ACCEPTED_MIME_TYPES.join(",")}
          multiple={multiple}
          className="sr-only"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white border border-stone-200 shadow-xs text-stone-700">
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.7}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
            />
          </svg>
        </div>

        <p className="text-sm font-medium text-stone-800">
          將圖片拖曳至此處，或{" "}
          <span className="underline underline-offset-4 text-stone-950">
            點擊選擇檔案
          </span>
        </p>
        <p className="mt-1 text-xs text-stone-500">
          支援 JPG、PNG、WebP、AVIF · 單檔上限 {maxSizeMB} MB
          {multiple ? ` · 最多 ${maxFiles} 張` : " · 單張主圖"}
        </p>
      </div>

      {/* 格式／大小驗證錯誤提示 */}
      {validationError && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          {validationError}
        </div>
      )}

      {/* 多圖預覽與上傳進度列表 */}
      {items.length > 0 && (
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="group relative flex gap-3 rounded-xl border border-stone-200 bg-stone-50/50 p-2.5"
            >
              {/* 縮圖 */}
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.uploaded?.url ?? item.previewUrl}
                  alt={item.originalName}
                  className="h-full w-full object-cover"
                />
                {item.status === "uploading" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/45 text-[11px] font-semibold text-white">
                    {item.progress}%
                  </div>
                )}
              </div>

              {/* 資訊與進度條 */}
              <div className="min-w-0 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className="truncate text-xs font-medium text-stone-900"
                      title={item.originalName}
                    >
                      {item.originalName}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="text-xs text-stone-400 hover:text-red-600 transition-colors shrink-0"
                      aria-label={`移除 ${item.originalName}`}
                    >
                      移除
                    </button>
                  </div>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    {formatFileSize(item.size)}
                  </p>
                </div>

                {item.status === "uploading" && (
                  <div className="space-y-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
                      <div
                        className="h-full rounded-full bg-stone-900 transition-all duration-200"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-stone-500">
                      正在上傳至 Cloudflare R2...
                    </p>
                  </div>
                )}

                {item.status === "done" && item.uploaded && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="inline-flex items-center rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 border border-emerald-200">
                      已上傳 R2
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyUrl(item.id, item.uploaded!.url)
                      }
                      className="text-[11px] text-stone-600 hover:text-stone-950 underline underline-offset-2"
                    >
                      {copiedId === item.id ? "已複製網址" : "複製網址"}
                    </button>
                    <a
                      href={item.uploaded.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-stone-600 hover:text-stone-950 underline underline-offset-2"
                    >
                      開啟原圖
                    </a>
                  </div>
                )}

                {item.status === "error" && (
                  <p className="text-[11px] text-red-600 leading-snug">
                    {item.errorMessage ?? "上傳失敗"}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
