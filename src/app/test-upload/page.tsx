"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ImageUploader,
  type UploadedImageItem,
} from "@/components/ui/ImageUploader";
import type { UploadCategory } from "@/lib/r2";

interface UploadStatusResponse {
  configured: boolean;
  bucketName: string;
  categories: UploadCategory[];
  maxSizeBytes: number;
}

export default function TestUploadPage() {
  const [artworkId, setArtworkId] = useState("ART-2026-00001");
  const [r2Status, setR2Status] = useState<UploadStatusResponse | null>(null);
  const [uploadedMap, setUploadedMap] = useState<
    Record<UploadCategory, UploadedImageItem[]>
  >({
    "artworks/main": [],
    "artworks/details": [],
    "proofs/packaging": [],
    "relist/verification": [],
    "b2b-spaces": [],
  });

  useEffect(() => {
    fetch("/api/upload")
      .then((res) => res.json())
      .then((data: UploadStatusResponse) => setR2Status(data))
      .catch(() => setR2Status(null));
  }, []);

  const allUploaded = Object.values(uploadedMap).flat();

  return (
    <main className="min-h-screen bg-[#F7F5EF] text-stone-900">
      {/* 頂部導覽列 */}
      <header className="border-b border-stone-200 bg-white/90 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-6xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs uppercase tracking-[0.2em] text-stone-500 hover:text-stone-900 transition-colors"
            >
              Art Gallery Marketplace
            </Link>
            <span className="text-stone-300">/</span>
            <span className="text-sm font-medium text-stone-900">
              R2 圖片上傳測試台
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium border ${
                r2Status?.configured
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  r2Status?.configured ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {r2Status
                ? r2Status.configured
                  ? `R2 已連線 (${r2Status.bucketName})`
                  : "R2 環境變數未完整設定"
                : "檢查 R2 狀態中..."}
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-10 space-y-8">
        {/* 頁首說明與作品 ID 綁定設定 */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-stone-200">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-stone-500">
              Step 2 · Cloudflare R2 Storage Verification
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900">
              作品與防弊存證圖片上傳中心
            </h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              透過 S3 相容 SDK 將高畫質原圖直傳至 Cloudflare R2（無本地硬碟寫入、完全相容 Cloudflare Pages），並依業務場景自動分類儲存。
            </p>
          </div>

          <div className="w-full lg:w-72 space-y-1.5">
            <label
              htmlFor="artwork-id-input"
              className="block text-xs font-medium text-stone-700"
            >
              綁定永久作品編號（選填，將寫入 R2 路徑）
            </label>
            <input
              id="artwork-id-input"
              type="text"
              value={artworkId}
              onChange={(e) => setArtworkId(e.target.value)}
              placeholder="例如 ART-2026-00001"
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-mono text-stone-900 focus:border-stone-900 focus:outline-none"
            />
          </div>
        </section>

        {/* 四大分類上傳元件 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ImageUploader
            category="artworks/main"
            artworkId={artworkId}
            multiple={false}
            maxFiles={1}
            onChange={(images) =>
              setUploadedMap((prev) => ({ ...prev, "artworks/main": images }))
            }
          />

          <ImageUploader
            category="artworks/details"
            artworkId={artworkId}
            multiple={true}
            maxFiles={6}
            onChange={(images) =>
              setUploadedMap((prev) => ({ ...prev, "artworks/details": images }))
            }
          />

          <ImageUploader
            category="proofs/packaging"
            artworkId={artworkId}
            multiple={true}
            maxFiles={6}
            onChange={(images) =>
              setUploadedMap((prev) => ({ ...prev, "proofs/packaging": images }))
            }
          />

          <ImageUploader
            category="relist/verification"
            artworkId={artworkId}
            multiple={true}
            maxFiles={6}
            onChange={(images) =>
              setUploadedMap((prev) => ({
                ...prev,
                "relist/verification": images,
              }))
            }
          />
        </div>

        {/* 已上傳公開網址彙整清單 */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-stone-900">
                本次上傳回傳結果（R2 Public URLs）
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                上傳完成後，公開網址與 Object Key 將即時彙整於下方供寫入資料庫使用。
              </p>
            </div>
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700">
              共 {allUploaded.length} 張
            </span>
          </div>

          {allUploaded.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-200 bg-stone-50/70 py-8 text-center text-xs text-stone-500">
              尚未上傳任何圖片。請於上方任一區塊拖曳或選擇圖片進行測試。
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {allUploaded.map((img) => (
                <li
                  key={img.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-stone-900 px-2 py-0.5 font-mono text-[10px] text-white">
                        {img.category}
                      </span>
                      <span className="font-medium text-stone-900 truncate">
                        {img.originalName}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-stone-500 break-all">
                      {img.url}
                    </p>
                  </div>
                  <a
                    href={img.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-lg border border-stone-200 px-3 py-1.5 text-stone-700 hover:bg-stone-50 transition-colors"
                  >
                    檢視圖片 →
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
