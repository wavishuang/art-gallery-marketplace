"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ImageUploader,
  type UploadedImageItem,
} from "@/components/ui/ImageUploader";
import { PayoutCalculatorCard } from "@/components/seller/PayoutCalculatorCard";
import { RemittanceReportCard } from "@/components/orders/RemittanceReportCard";
import {
  formatDateTimeZh,
  getOrderStatusMeta,
  type OrderDTO,
} from "@/lib/bank-info";
import type {
  DashboardCollectionItemDTO,
  DashboardPortalData,
  DashboardRentalContractDTO,
  DashboardRentalLogDTO,
  DashboardWatchItemDTO,
} from "@/lib/portals";
import {
  formatDateZh,
  formatDimensions,
  formatNTD,
  type ArtworkDTO,
} from "@/types/artwork";

type DashboardTab = "watchlist" | "collection" | "rental" | "orders";

interface PersonaOption {
  id: string;
  label: string;
  subtitle: string;
  watchUserId: string | "ALL";
  ownerUserId: string | "ALL";
  renterUserId: string | "ALL";
}

const PERSONAS: PersonaOption[] = [
  {
    id: "demo-all",
    label: "全模組示範藏家",
    subtitle: "同時檢視追蹤、藏品庫 (ART-2026-00007) 與 48H 租賃空間",
    watchUserId: "buyer-alice-01",
    ownerUserId: "ALL",
    renterUserId: "ALL",
  },
  {
    id: "buyer-alice-01",
    label: "藏家 Alice (追蹤活躍)",
    subtitle: "user_id: buyer-alice-01",
    watchUserId: "buyer-alice-01",
    ownerUserId: "buyer-alice-01",
    renterUserId: "buyer-alice-01",
  },
  {
    id: "collector-lin-vip",
    label: "VIP 藏家 L. (持有 ART-2026-00007)",
    subtitle: "user_id: collector-lin-vip",
    watchUserId: "ALL",
    ownerUserId: "collector-lin-vip",
    renterUserId: "collector-lin-vip",
  },
  {
    id: "renter-corp-tech-01",
    label: "企業年度換畫租戶 (48H優先買斷)",
    subtitle: "user_id: renter-corp-tech-01",
    watchUserId: "ALL",
    ownerUserId: "renter-corp-tech-01",
    renterUserId: "renter-corp-tech-01",
  },
  {
    id: "renter-home-grace-02",
    label: "單件月租戶 Grace",
    subtitle: "user_id: renter-home-grace-02",
    watchUserId: "ALL",
    ownerUserId: "renter-home-grace-02",
    renterUserId: "renter-home-grace-02",
  },
];

const DEMO_ORDERS = [
  {
    orderId: "ORD-2026-0891",
    artworkId: "ART-2026-00008",
    title: "冬日北海岸 (Winter North Coast)",
    artist: "林澄川 (Cheng-Chuan Lin)",
    imageUrl:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900",
    amount: 118000,
    stage: 3, // 1:託管中, 2:已出貨, 3:7 天鑑賞期倒數
    escrowDaysRemaining: 9,
    carrier: "墨白朱青專車藝術物流 · 單號 TW-ART-883421",
  },
  {
    orderId: "ORD-2026-0904",
    artworkId: "ART-2026-00002",
    title: "山嵐留白 No.7 (Mountain Mist & Void No.7)",
    artist: "蘇沐晴 (Mu-Ching Su)",
    imageUrl:
      "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=900",
    amount: 96000,
    stage: 2,
    escrowDaysRemaining: 14,
    carrier: "防撞木箱封箱完畢，預計明日上午抵達",
  },
];

function computeRofrRemaining(expiresIso: string | null): string {
  if (!expiresIso) return "48 小時內有效";
  const diffMs = new Date(expiresIso).getTime() - Date.now();
  if (diffMs <= 0) return "即將截止（請立即確認）";
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return `剩餘 ${hours} 小時 ${mins} 分`;
}

export function DashboardClient({
  initialData,
  initialTab = "watchlist",
}: {
  initialData: DashboardPortalData;
  initialTab?: DashboardTab;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [personaId, setPersonaId] = useState<string>("demo-all");
  const [watchSubTab, setWatchSubTab] = useState<"available" | "archive">(
    "available"
  );

  // 本地可變狀態以便即時回饋
  const [watchItems, setWatchItems] = useState<DashboardWatchItemDTO[]>(
    initialData.watchItems
  );
  const [bankOrders, setBankOrders] = useState<OrderDTO[]>(
    initialData.orders
  );
  const [toast, setToast] = useState<string | null>(null);

  // 一鍵再次展售 (Relist) 彈窗狀態
  const [relistTarget, setRelistTarget] =
    useState<DashboardCollectionItemDTO | null>(null);
  const [relistPrice, setRelistPrice] = useState<string>("280000");
  const [relistCondition, setRelistCondition] = useState<string>(
    "恆溫恆濕私人空間妥善保存，畫布與胡桃木框皆無刮痕與褪色，附原始 COA 證書。"
  );
  const [relistPhotos, setRelistPhotos] = useState<UploadedImageItem[]>([]);
  const [relistSubmitting, setRelistSubmitting] = useState(false);
  const [relistError, setRelistError] = useState<string | null>(null);

  // 預約本月換畫 (Monthly Swap) 彈窗狀態
  const [swapTarget, setSwapTarget] = useState<{
    contract: DashboardRentalContractDTO;
    log: DashboardRentalLogDTO;
  } | null>(null);
  const [selectedSwapArtworkId, setSelectedSwapArtworkId] =
    useState<string>("");
  const [swapSubmitting, setSwapSubmitting] = useState(false);

  // 以租代買 (Rent-to-Own) 彈窗狀態
  const [buyoutTarget, setBuyoutTarget] = useState<{
    contract: DashboardRentalContractDTO;
    log: DashboardRentalLogDTO;
  } | null>(null);
  const [buyoutSubmitting, setBuyoutSubmitting] = useState(false);

  // 訂單退貨申請與開箱存證
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState("空間色調與預期不符");
  const [returnedOrderIds, setReturnedOrderIds] = useState<string[]>([]);
  const [unboxingPhotosByOrder, setUnboxingPhotosByOrder] = useState<
    Record<string, UploadedImageItem[]>
  >({});

  const persona =
    PERSONAS.find((p) => p.id === personaId) ?? PERSONAS[0];

  // 依目前角色篩選追蹤清單、藏品庫與租賃合約
  const visibleWatches = useMemo(() => {
    if (persona.watchUserId === "ALL") return watchItems;
    return watchItems.filter((w) => w.user_id === persona.watchUserId);
  }, [watchItems, persona.watchUserId]);

  const availableWatches = visibleWatches.filter(
    (w) => w.artwork.current_status === "Available"
  );
  const archiveWatches = visibleWatches.filter(
    (w) =>
      w.artwork.current_status === "In_Collection" ||
      w.artwork.current_status === "Rented_Out"
  );

  const visibleCollections = useMemo(() => {
    if (persona.ownerUserId === "ALL") return initialData.collectionItems;
    return initialData.collectionItems.filter(
      (c) => c.artwork.current_owner_id === persona.ownerUserId
    );
  }, [initialData.collectionItems, persona.ownerUserId]);

  const visibleContracts = useMemo(() => {
    if (persona.renterUserId === "ALL") return initialData.rentalContracts;
    return initialData.rentalContracts.filter(
      (c) => c.renter_user_id === persona.renterUserId
    );
  }, [initialData.rentalContracts, persona.renterUserId]);

  // 切換追蹤通知開關
  const handleToggleNotify = async (
    watchId: string,
    field: "notify_on_relist" | "notify_on_price_drop" | "notify_on_rent_return",
    nextValue: boolean
  ) => {
    setWatchItems((prev) =>
      prev.map((w) =>
        w.watch_id === watchId ? { ...w, [field]: nextValue } : w
      )
    );
    const res = await fetch("/api/watchlists", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ watchId, [field]: nextValue }),
    });
    if (res.ok) {
      setToast("已更新追蹤通知偏好設定。");
    }
  };

  // 取消追蹤
  const handleUnwatch = async (watchId: string) => {
    const res = await fetch(
      `/api/watchlists?watchId=${encodeURIComponent(watchId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setWatchItems((prev) => prev.filter((w) => w.watch_id !== watchId));
      setToast("已取消追蹤該作品。");
    }
  };

  // 開啟一鍵再次展售彈窗
  const openRelistModal = (item: DashboardCollectionItemDTO) => {
    const suggested = Math.round(
      ((item.artwork.activeListing?.price ?? 120000) * 1.15) / 1000
    ) * 1000;
    setRelistTarget(item);
    setRelistPrice(String(suggested));
    setRelistPhotos([]);
    setRelistError(null);
  };

  // 送出一鍵再次展售 API
  const handleRelistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!relistTarget || relistSubmitting) return;
    setRelistError(null);
    setRelistSubmitting(true);

    try {
      const res = await fetch(
        `/api/artworks/${encodeURIComponent(relistTarget.artwork.artwork_id)}/relist`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sellerId: relistTarget.artwork.current_owner_id,
            price: Number(relistPrice),
            conditionReport: relistCondition,
            verificationPhotos: relistPhotos.map((p) => p.url),
          }),
        }
      );
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setRelistError(data.error ?? "送出失敗");
      } else {
        setToast(data.message ?? "一鍵再次展售已送出審核！");
        setRelistTarget(null);
        router.refresh();
      }
    } catch {
      setRelistError("連線失敗，請稍後再試。");
    } finally {
      setRelistSubmitting(false);
    }
  };

  // 送出預約換畫 API
  const handleSwapSubmit = async () => {
    if (!swapTarget || !selectedSwapArtworkId || swapSubmitting) return;
    setSwapSubmitting(true);
    try {
      const res = await fetch("/api/rentals/swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contractId: swapTarget.contract.contract_id,
          currentLogId: swapTarget.log.log_id,
          newArtworkId: selectedSwapArtworkId,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (res.ok) {
        setToast(data.message ?? "已成功預約本月換畫！");
        setSwapTarget(null);
        setSelectedSwapArtworkId("");
        router.refresh();
      } else {
        setToast(data.error ?? "換畫預約失敗");
      }
    } finally {
      setSwapSubmitting(false);
    }
  };

  // 送出以租代買買斷 API
  const handleBuyoutSubmit = async () => {
    if (!buyoutTarget || buyoutSubmitting) return;
    setBuyoutSubmitting(true);
    try {
      const res = await fetch("/api/rentals/buyout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          logId: buyoutTarget.log.log_id,
          buyerUserId: buyoutTarget.contract.renter_user_id,
          buyerDisplayLabel: `${persona.label} (以租代買)`,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (res.ok) {
        setToast(data.message ?? "已完成以租代買所有權移轉！");
        setBuyoutTarget(null);
        router.refresh();
      } else {
        setToast(data.error ?? "以租代買失敗");
      }
    } finally {
      setBuyoutSubmitting(false);
    }
  };

  // Relist 即時分潤試算
  const relistPriceNum = Math.max(0, Number(relistPrice) || 0);

  // Swap 候選清單（依合約額度上限過濾）
  const eligibleSwapArtworks: ArtworkDTO[] = useMemo(() => {
    if (!swapTarget) return [];
    const limit = swapTarget.contract.tier_artwork_value_limit;
    return initialData.availableSwapCandidates.filter(
      (a) =>
        a.artwork_id !== swapTarget.log.artwork_id &&
        (a.activeListing?.price ?? 0) <= limit
    );
  }, [swapTarget, initialData.availableSwapCandidates]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* 頂部頁首與模擬角色切換器 */}
      <section className="rounded-2xl border border-[#DDDAD3] bg-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-medium">
              COLLECTOR PORTAL
            </span>
            <span className="text-stone-300">·</span>
            <Link
              href="/studio"
              className="text-xs text-[#5C6360] hover:text-[#C63D2F] underline underline-offset-4"
            >
              切換至賣家工作台 (/studio) →
            </Link>
          </div>
          <h1 className="font-serif-gallery text-2xl sm:text-3xl font-semibold text-[#1E1E20]">
            買家／藏家整合個人中心
          </h1>
          <p className="text-xs sm:text-sm text-[#5C6360]">
            一站管理畫作需求追蹤池、已買斷私人藏品與一鍵再次展售、租賃換畫空間及 7 天鑑賞期開箱存證。
          </p>
        </div>

        {/* 模擬登入角色切換器 */}
        <div className="w-full lg:w-80 rounded-xl bg-[#F7F5EF] border border-[#DDDAD3] p-3.5 space-y-1.5">
          <label
            htmlFor="dashboard-persona"
            className="block text-[11px] font-semibold text-[#1E1E20]"
          >
            測試角色切換（串接真實 Supabase 資料）
          </label>
          <select
            id="dashboard-persona"
            value={personaId}
            onChange={(e) => setPersonaId(e.target.value)}
            className="w-full rounded-lg border border-[#DDDAD3] bg-white px-3 py-2 text-xs text-[#1E1E20] focus:border-[#0B3D36] focus:outline-none"
          >
            {PERSONAS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          <p className="text-[11px] text-[#5C6360]">{persona.subtitle}</p>
        </div>
      </section>

      {/* 即時操作提示條 */}
      {toast && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900 flex items-center justify-between gap-3">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-emerald-700 hover:text-emerald-950 font-medium cursor-pointer"
          >
            關閉 ✕
          </button>
        </div>
      )}

      {/* 四大管理模組頂部頁籤導覽 */}
      <nav
        aria-label="個人中心功能模組"
        className="flex flex-wrap gap-2 border-b border-[#DDDAD3] pb-4"
      >
        {[
          {
            id: "watchlist" as const,
            label: "我的追蹤清單",
            sub: "My Watchlist",
            count: visibleWatches.length,
          },
          {
            id: "collection" as const,
            label: "我的藏品庫",
            sub: "My Collection & Relist",
            count: visibleCollections.length,
          },
          {
            id: "rental" as const,
            label: "我的租賃空間",
            sub: "Swap & Rent-to-Own",
            count: visibleContracts.reduce((acc, c) => acc + c.logs.length, 0),
          },
          {
            id: "orders" as const,
            label: "買賣訂單與開箱存證",
            sub: "Orders & Video Proof",
            count: bankOrders.length + DEMO_ORDERS.length,
          },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 rounded-full px-5 py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                active
                  ? "bg-[#0B3D36] text-[#F7F5EF] border-[#0B3D36]"
                  : "bg-white text-[#5C6360] border-[#DDDAD3] hover:border-[#0B3D36] hover:text-[#1E1E20]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-mono ${
                  active
                    ? "bg-[#C63D2F] text-white"
                    : "bg-[#F7F5EF] text-[#5C6360] border border-[#DDDAD3]"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </nav>

      {/* ===================================================== */}
      {/* 模組 1：我的追蹤清單 (My Watchlist) */}
      {/* ===================================================== */}
      {activeTab === "watchlist" && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex rounded-full border border-[#DDDAD3] bg-white p-1">
              <button
                type="button"
                onClick={() => setWatchSubTab("available")}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  watchSubTab === "available"
                    ? "bg-[#C63D2F] text-white"
                    : "text-[#5C6360] hover:text-[#1E1E20]"
                }`}
              >
                販售中 (Available) · {availableWatches.length}
              </button>
              <button
                type="button"
                onClick={() => setWatchSubTab("archive")}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  watchSubTab === "archive"
                    ? "bg-[#C63D2F] text-white"
                    : "text-[#5C6360] hover:text-[#1E1E20]"
                }`}
              >
                私人收藏中 / 出租中 (等待釋出通知) · {archiveWatches.length}
              </button>
            </div>
            <Link
              href="/explore"
              className="text-xs font-medium text-[#C63D2F] hover:underline"
            >
              + 探索更多作品加入追蹤
            </Link>
          </div>

          {(watchSubTab === "available" ? availableWatches : archiveWatches)
            .length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DDDAD3] bg-white p-12 text-center text-xs text-[#5C6360]">
              此分類目前尚無追蹤作品。切換另一個頁籤或前往探索頁點擊愛心即可加入追蹤。
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(watchSubTab === "available"
                ? availableWatches
                : archiveWatches
              ).map((item) => (
                <div
                  key={item.watch_id}
                  className="rounded-2xl border border-[#DDDAD3] bg-white p-5 flex flex-col sm:flex-row gap-4 shadow-xs"
                >
                  <Link
                    href={`/artwork/${item.artwork_id}`}
                    className="h-32 w-full sm:w-32 shrink-0 rounded-xl overflow-hidden bg-stone-100"
                  >
                    {item.artwork.primary_image_url && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.artwork.primary_image_url}
                        alt={item.artwork.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </Link>

                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block rounded bg-[#F7F5EF] border border-[#DDDAD3] px-2 py-0.5 font-mono text-[10px] text-[#5C6360]">
                          {item.artwork.current_status}
                        </span>
                        <Link
                          href={`/artwork/${item.artwork_id}`}
                          className="block font-serif-gallery text-base font-semibold text-[#1E1E20] hover:text-[#C63D2F] mt-1"
                        >
                          {item.artwork.title}
                        </Link>
                        <p className="text-xs text-[#5C6360]">
                          {item.artwork.is_anonymous
                            ? "作者不詳 / 佚名"
                            : item.artwork.artist?.display_name}{" "}
                          · {formatNTD(item.artwork.activeListing?.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleUnwatch(item.watch_id)}
                        className="text-xs text-[#5C6360] hover:text-[#C63D2F] shrink-0 cursor-pointer"
                      >
                        取消追蹤
                      </button>
                    </div>

                    {/* 三組即時資料庫通知開關 */}
                    <div className="pt-2.5 border-t border-[#DDDAD3] grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                      <label className="flex items-center gap-1.5 text-[#44403C] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.notify_on_price_drop}
                          onChange={(e) =>
                            handleToggleNotify(
                              item.watch_id,
                              "notify_on_price_drop",
                              e.target.checked
                            )
                          }
                          className="accent-[#C63D2F]"
                        />
                        <span>降價提醒</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-[#44403C] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.notify_on_relist}
                          onChange={(e) =>
                            handleToggleNotify(
                              item.watch_id,
                              "notify_on_relist",
                              e.target.checked
                            )
                          }
                          className="accent-[#C63D2F]"
                        />
                        <span>再次展售通知</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-[#44403C] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.notify_on_rent_return}
                          onChange={(e) =>
                            handleToggleNotify(
                              item.watch_id,
                              "notify_on_rent_return",
                              e.target.checked
                            )
                          }
                          className="accent-[#C63D2F]"
                        />
                        <span>歸還釋出提醒</span>
                      </label>
                    </div>

                    {item.has_expressed_interest && (
                      <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-[11px] text-amber-900">
                        💌 已送出購買意願：{item.interest_message}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ===================================================== */}
      {/* 模組 2：我的藏品庫 (My Collection & 一鍵再次展售) */}
      {/* ===================================================== */}
      {activeTab === "collection" && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif-gallery text-xl font-semibold text-[#1E1E20]">
                我的永久典藏庫 (My Collection)
              </h2>
              <p className="text-xs text-[#5C6360] mt-1">
                所有於平台買斷之作品均永久建檔保留規格、COA 與流轉履歷，隨時可透過【一鍵再次展售】進入二級市場流通。
              </p>
            </div>
          </div>

          {visibleCollections.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DDDAD3] bg-white p-12 text-center text-xs text-[#5C6360]">
              目前此角色名下尚無已買斷藏品。建議切換為「全模組示範藏家」或「VIP 藏家 L.」檢視 `ART-2026-00007`。
            </div>
          ) : (
            <div className="space-y-6">
              {visibleCollections.map((item) => {
                const aw = item.artwork;
                const isPendingRelist = aw.current_status === "Under_Review";
                return (
                  <article
                    key={aw.artwork_id}
                    className="rounded-2xl border border-[#DDDAD3] bg-white overflow-hidden shadow-xs"
                  >
                    {/* 市場熱度指標橫幅 */}
                    <div className="bg-gradient-to-r from-[#C63D2F]/10 via-amber-50 to-[#F7F5EF] border-b border-[#DDDAD3] px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#C63D2F]">
                        🔥 市場熱度指標：目前有{" "}
                        <strong>{aw.watchlistCount}</strong> 位買家正在追蹤此作品，其中{" "}
                        <strong>{aw.interestCount}</strong> 位已表達匿名購買意願
                      </span>
                      <span className="font-mono text-[11px] text-[#5C6360]">
                        永久編號 {aw.artwork_id} · COA{" "}
                        {aw.coa_serial_number ?? "已存證"}
                      </span>
                    </div>

                    <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                      <Link
                        href={`/artwork/${aw.artwork_id}`}
                        className="lg:col-span-3 aspect-[4/3] rounded-xl overflow-hidden bg-stone-100"
                      >
                        {aw.primary_image_url && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={aw.primary_image_url}
                            alt={aw.title}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </Link>

                      <div className="lg:col-span-6 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                              isPendingRelist
                                ? "bg-amber-100 text-amber-900"
                                : "bg-[#0B3D36] text-[#F7F5EF]"
                            }`}
                          >
                            {isPendingRelist
                              ? "二次展售審核中 (Under_Review)"
                              : "私人收藏中 (In_Collection)"}
                          </span>
                          <span className="text-xs text-[#5C6360]">
                            持有人：{aw.current_owner_label}
                          </span>
                        </div>

                        <h3 className="font-serif-gallery text-xl font-semibold text-[#1E1E20]">
                          {aw.title}
                        </h3>
                        <p className="text-xs text-[#5C6360]">
                          {aw.is_anonymous
                            ? "作者不詳 / 佚名"
                            : aw.artist?.display_name}{" "}
                          · {aw.medium} · {formatDimensions(aw.dimensions)}
                        </p>
                        <p className="text-xs text-[#5C6360]">
                          原購入參考價：{formatNTD(aw.activeListing?.price)} ·
                          流轉存證 {item.provenance_history.length} 筆
                        </p>

                        {item.interestMessages.length > 0 && (
                          <div className="pt-2 space-y-1">
                            <p className="text-[11px] font-medium text-[#1E1E20]">
                              最新匿名藏家求購留言：
                            </p>
                            {item.interestMessages.slice(0, 2).map((m, idx) => (
                              <p
                                key={`${m.user_id}-${idx}`}
                                className="text-[11px] text-[#5C6360] bg-[#F7F5EF] border border-[#DDDAD3] rounded-lg px-3 py-1.5"
                              >
                                「{m.message}」
                              </p>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="lg:col-span-3 flex flex-col gap-2.5">
                        {isPendingRelist ? (
                          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-center text-xs text-amber-900">
                            已提交實拍照供 Admin 防掉包審核，通過後將自動通知{" "}
                            {aw.watchlistCount} 位追蹤者。
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openRelistModal(item)}
                            className="w-full rounded-full bg-[#C63D2F] py-3 px-4 text-xs font-medium text-white hover:bg-[#A83226] transition-colors cursor-pointer"
                          >
                            🔄 一鍵再次展售 (Relist Artwork)
                          </button>
                        )}
                        <Link
                          href={`/artwork/${aw.artwork_id}`}
                          className="w-full text-center rounded-full border border-[#DDDAD3] py-2.5 px-4 text-xs font-medium text-[#1E1E20] hover:border-[#0B3D36] transition-colors"
                        >
                          檢視永久保留頁 →
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ===================================================== */}
      {/* 模組 3：我的租賃空間 (My Rental Space) */}
      {/* ===================================================== */}
      {activeTab === "rental" && (
        <section className="space-y-8">
          {visibleContracts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DDDAD3] bg-white p-12 text-center text-xs text-[#5C6360]">
              目前此角色尚無啟用中的租賃合約。可切換為「全模組示範藏家」或「企業年度換畫租戶」檢視真實租賃合約與 48H 優先買斷倒數。
            </div>
          ) : (
            visibleContracts.map((contract) => (
              <div key={contract.contract_id} className="space-y-5">
                {/* 租賃合約總覽卡片 */}
                <div className="rounded-2xl border border-[#DDDAD3] bg-white p-6 grid grid-cols-1 md:grid-cols-4 gap-5 items-center">
                  <div className="md:col-span-1 space-y-1">
                    <span className="inline-flex rounded-full bg-[#0B3D36] px-3 py-0.5 text-[11px] font-medium text-[#F7F5EF]">
                      {contract.plan_type === "Annual_Swap"
                        ? "年度換畫訂閱制 (Annual Swap)"
                        : "單件彈性月租 (Monthly Single)"}
                    </span>
                    <p className="font-mono text-xs text-[#5C6360] pt-1">
                      合約編號：{contract.contract_id}
                    </p>
                    <p className="text-[11px] text-[#5C6360]">
                      期間：{formatDateZh(contract.start_date)} –{" "}
                      {formatDateZh(contract.end_date)}
                    </p>
                  </div>

                  <div className="border-l border-[#DDDAD3] pl-4">
                    <p className="text-[11px] text-[#5C6360]">畫作總價值額度上限</p>
                    <p className="font-serif-gallery text-xl font-semibold text-[#1E1E20] mt-0.5">
                      {formatNTD(contract.tier_artwork_value_limit)}
                    </p>
                  </div>

                  <div className="border-l border-[#DDDAD3] pl-4">
                    <p className="text-[11px] text-[#5C6360]">押金託管狀態</p>
                    <p className="font-serif-gallery text-xl font-semibold text-[#1E1E20] mt-0.5">
                      {formatNTD(contract.deposit_amount)}
                    </p>
                    <p className="text-[11px] text-emerald-700">✓ 平台安全託管中</p>
                  </div>

                  <div className="border-l border-[#DDDAD3] pl-4">
                    <p className="text-[11px] text-[#5C6360]">本月剩餘免費換畫次數</p>
                    <p className="font-serif-gallery text-2xl font-semibold text-[#C63D2F] mt-0.5">
                      {contract.swap_quota_remaining} 次
                    </p>
                  </div>
                </div>

                {/* 目前懸掛中作品明細 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {contract.logs.map((log) => {
                    const aw = log.artwork;
                    const price = aw.activeListing?.price ?? 0;
                    const isRofrAlert =
                      log.swap_status === "ROFR_48H_Active" ||
                      log.swap_status === "ROFR_Pending";
                    const isBoughtOut = log.swap_status === "Bought_Out";
                    return (
                      <article
                        key={log.log_id}
                        className={`rounded-2xl border bg-white overflow-hidden shadow-xs flex flex-col ${
                          isRofrAlert
                            ? "border-[#C63D2F] ring-1 ring-[#C63D2F]/25"
                            : "border-[#DDDAD3]"
                        }`}
                      >
                        {/* ⚡ 48 小時優先買斷倒數警告橫幅 */}
                        {isRofrAlert && (
                          <div className="bg-[#C63D2F] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold">
                              ⚡ 48 小時優先買斷倒數通知：已有第三方買家提出買斷申請！
                            </span>
                            <span className="rounded-full bg-white/20 px-2.5 py-0.5 font-mono text-[11px]">
                              {computeRofrRemaining(log.rofr_expires_at)}
                            </span>
                          </div>
                        )}

                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="flex gap-4">
                            <Link
                              href={`/artwork/${aw.artwork_id}`}
                              className="h-28 w-28 shrink-0 rounded-xl overflow-hidden bg-stone-100"
                            >
                              {aw.primary_image_url && (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={aw.primary_image_url}
                                  alt={aw.title}
                                  className="h-full w-full object-cover"
                                />
                              )}
                            </Link>

                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded bg-[#F7F5EF] border border-[#DDDAD3] px-2 py-0.5 font-mono text-[10px] text-[#5C6360]">
                                  {log.swap_status}
                                </span>
                                <span className="rounded bg-amber-50 border border-amber-200 px-2 py-0.5 font-mono text-[10px] text-amber-900">
                                  {aw.rented_buyout_policy}
                                </span>
                              </div>
                              <Link
                                href={`/artwork/${aw.artwork_id}`}
                                className="block font-serif-gallery text-base font-semibold text-[#1E1E20] hover:text-[#C63D2F]"
                              >
                                {aw.title}
                              </Link>
                              <p className="text-xs text-[#5C6360]">
                                起租日：{formatDateZh(log.rent_start_date)} ·
                                預計歸還：{formatDateZh(log.expected_return_date)}
                              </p>
                              <div className="pt-1 flex flex-wrap gap-3 text-xs">
                                <span className="text-[#5C6360]">
                                  已累積支付租金：
                                  <strong className="text-[#C63D2F]">
                                    {formatNTD(log.cumulative_rent_paid)}
                                  </strong>
                                </span>
                                <span className="text-[#5C6360]">
                                  原買斷價：
                                  <strong className="text-[#1E1E20]">
                                    {formatNTD(price)}
                                  </strong>
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* 換畫與以租代買操作按鈕 */}
                          {isBoughtOut ? (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-800 text-center">
                              ✓ 已透過「以租代買」完成買斷並移入我的藏品庫
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-[#DDDAD3]">
                              <button
                                type="button"
                                disabled={
                                  contract.swap_quota_remaining <= 0 ||
                                  log.swap_status === "Swap_Requested"
                                }
                                onClick={() => {
                                  setSwapTarget({ contract, log });
                                  setSelectedSwapArtworkId("");
                                }}
                                className="rounded-full border border-[#0B3D36] bg-white py-2.5 px-4 text-xs font-medium text-[#1E1E20] hover:bg-[#0B3D36] hover:text-white disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                              >
                                📅 預約本月換畫 (Monthly Swap)
                              </button>
                              <button
                                type="button"
                                onClick={() => setBuyoutTarget({ contract, log })}
                                className="rounded-full bg-[#C63D2F] py-2.5 px-4 text-xs font-medium text-white hover:bg-[#A83226] transition-colors cursor-pointer"
                              >
                                💎 以租代買 (折抵{" "}
                                {formatNTD(log.cumulative_rent_paid)})
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* ===================================================== */}
      {/* 模組 4：我的訂單（銀行匯款回報＋買賣託管與開箱存證） */}
      {/* ===================================================== */}
      {activeTab === "orders" && (
        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-serif-gallery text-xl font-semibold text-[#1E1E20]">
                我的訂單：銀行匯款回報與 7 天鑑賞期履約託管（Escrow）
              </h2>
              <p className="text-xs text-[#5C6360] mt-1">
                銀行匯款訂單請於 24 小時內完成轉帳並回報「匯款帳號後五碼」；管理員核帳通過後即轉為已售出並啟動防撞木箱託管出貨。
              </p>
            </div>
            <Link
              href="/checkout"
              className="rounded-full bg-[#C63D2F] px-4 py-2 text-xs font-medium text-white hover:bg-[#A83226] transition-colors self-start sm:self-auto"
            >
              🏦 前往銀行匯款結帳 →
            </Link>
          </div>

          {/* 真實資料庫銀行匯款託管訂單列表 */}
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C63D2F]">
                即時銀行匯款託管訂單（PostgreSQL 即時同步 · {bankOrders.length} 筆）
              </h3>
            </div>

            {bankOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DDDAD3] bg-white p-8 text-center space-y-3">
                <p className="text-sm text-[#5C6360]">
                  目前尚無銀行匯款託管訂單。您可以選擇任意可購買畫作前往結帳，體驗 24 小時保留與回報後五碼流程。
                </p>
                <Link
                  href="/checkout"
                  className="inline-block rounded-full bg-[#0B3D36] px-5 py-2 text-xs font-medium text-white hover:bg-[#C63D2F]"
                >
                  立即前往結帳頁
                </Link>
              </div>
            ) : (
              bankOrders.map((order) => {
                const statusMeta = getOrderStatusMeta(order.status);
                const uploadedProofs =
                  unboxingPhotosByOrder[order.order_id] ?? [];
                return (
                  <article
                    key={order.order_id}
                    className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-5 shadow-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DDDAD3]">
                      <div className="flex items-center gap-4 min-w-0">
                        {order.artwork.primary_image_url && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={order.artwork.primary_image_url}
                            alt={order.artwork.title}
                            className="h-16 w-16 rounded-xl object-cover bg-stone-100 shrink-0"
                          />
                        )}
                        <div className="min-w-0 space-y-0.5">
                          <p className="font-mono text-xs text-[#5C6360]">
                            {order.order_id} · {order.artwork_id} ·{" "}
                            {formatDateTimeZh(order.created_at)}
                          </p>
                          <Link
                            href={`/checkout/complete/${encodeURIComponent(
                              order.order_id
                            )}`}
                            className="font-serif-gallery text-base font-semibold text-[#1E1E20] hover:text-[#C63D2F] block truncate"
                          >
                            {order.artwork.title}
                          </Link>
                          <p className="text-xs text-[#5C6360]">
                            {order.artwork.artist_name} · 應付{" "}
                            <strong className="text-[#1E1E20]">
                              {formatNTD(order.total_amount)}
                            </strong>{" "}
                            （{order.shipping_label}）
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.shortLabel}
                        </span>
                        <Link
                          href={`/checkout/complete/${encodeURIComponent(
                            order.order_id
                          )}`}
                          className="rounded-full border border-[#DDDAD3] px-3.5 py-1.5 text-xs text-[#5C6360] hover:border-[#0B3D36] hover:text-[#1E1E20]"
                        >
                          查看訂單詳情 →
                        </Link>
                      </div>
                    </div>

                    {/* 銀行匯款資訊＋回報後五碼表單／核帳狀態卡 */}
                    <RemittanceReportCard
                      order={order}
                      compact={true}
                      onUpdated={(updated) => {
                        setBankOrders((prev) =>
                          prev.map((o) =>
                            o.order_id === updated.order_id ? updated : o
                          )
                        );
                        setToast(
                          `訂單 ${updated.order_id} 已回報匯款帳號後五碼（${updated.remittance_last_five}），進入待管理員人工核帳狀態。`
                        );
                        router.refresh();
                      }}
                    />

                    {/* 核帳通過 (paid) 後顯示 7 天履約託管出貨與開箱存證上傳 */}
                    {order.status === "paid" && (
                      <div className="pt-2 border-t border-[#DDDAD3]">
                        <ImageUploader
                          category="proofs/packaging"
                          artworkId={order.artwork_id}
                          multiple={true}
                          maxFiles={4}
                          label="一鏡到底開箱存證影片／照片上傳"
                          helperText="收到作品拆封時請錄製開箱存證，確保 7 天鑑賞期履約託管（Escrow）與全額運輸險權益。"
                          initialImages={uploadedProofs}
                          onChange={(imgs) =>
                            setUnboxingPhotosByOrder((prev) => ({
                              ...prev,
                              [order.order_id]: imgs,
                            }))
                          }
                        />
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>

          <div className="space-y-6 pt-4 border-t border-[#DDDAD3]">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C6360]">
              歷史鑑賞期示範訂單（7 天履約託管開箱存證範例）
            </h3>
            {DEMO_ORDERS.map((order) => {
              const isReturned = returnedOrderIds.includes(order.orderId);
              const uploadedProofs = unboxingPhotosByOrder[order.orderId] ?? [];
              return (
                <article
                  key={order.orderId}
                  className="rounded-2xl border border-[#DDDAD3] bg-white p-6 space-y-5 shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DDDAD3]">
                    <div className="flex items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={order.imageUrl}
                        alt={order.title}
                        className="h-16 w-16 rounded-xl object-cover bg-stone-100"
                      />
                      <div>
                        <p className="font-mono text-xs text-[#5C6360]">
                          {order.orderId} · {order.artworkId}
                        </p>
                        <h3 className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
                          {order.title}
                        </h3>
                        <p className="text-xs text-[#5C6360]">
                          {order.artist} · {formatNTD(order.amount)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isReturned ? (
                        <span className="rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-xs font-medium">
                          已提交鑑賞期退貨申請（物流安排收回中）
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setReturnOrderId(order.orderId)}
                          className="rounded-full border border-[#DDDAD3] px-4 py-2 text-xs text-[#5C6360] hover:border-[#C63D2F] hover:text-[#C63D2F] transition-colors cursor-pointer"
                        >
                          鑑賞期退貨申請
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 三階段進度條：託管中 -> 已出貨 -> 7 天鑑賞期倒數 */}
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    {[
                      { step: 1, title: "1. 資金託管中", desc: "Escrow 安全鎖定" },
                      { step: 2, title: "2. 藝術專車已出貨", desc: order.carrier },
                      {
                        step: 3,
                        title: `3. 7 天鑑賞期倒數`,
                        desc:
                          order.stage >= 3
                            ? `剩餘 ${order.escrowDaysRemaining} 天確認撥款`
                            : "作品簽收後起算",
                      },
                    ].map((s) => {
                      const active = order.stage >= s.step;
                      return (
                        <div
                          key={s.step}
                          className={`rounded-xl border p-3 ${
                            active
                              ? "border-[#0B3D36] bg-[#F7F5EF]"
                              : "border-[#DDDAD3] bg-white opacity-60"
                          }`}
                        >
                          <p className="font-semibold text-[#1E1E20]">
                            {s.title}
                          </p>
                          <p className="text-[11px] text-[#5C6360] mt-0.5">
                            {s.desc}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* 開箱存證上傳元件 */}
                  <div>
                    <ImageUploader
                      category="proofs/packaging"
                      artworkId={order.artworkId}
                      multiple={true}
                      maxFiles={4}
                      label="一鏡到底開箱存證影片／照片上傳"
                      helperText="請拍攝未拆封木箱外觀、拆封過程與作品正反面細節，作為 7 天鑑賞期與全額運輸險存證。"
                      checklist={[
                        "未拆封木箱與外箱封條外觀",
                        "一鏡到底拆封與作品正反面細節",
                      ]}
                      initialImages={uploadedProofs}
                      onChange={(imgs) =>
                        setUnboxingPhotosByOrder((prev) => ({
                          ...prev,
                          [order.orderId]: imgs,
                        }))
                      }
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ===================================================== */}
      {/* 彈窗 A：一鍵再次展售 (Relist Artwork) */}
      {/* ===================================================== */}
      {relistTarget && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 backdrop-blur-[2px] p-4 overflow-y-auto">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#DDDAD3] bg-[#F7F5EF] p-6 sm:p-7 shadow-2xl my-4 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C63D2F] font-medium">
                  ONE-CLICK PLATFORM RELIST
                </p>
                <h3 className="font-serif-gallery text-xl font-semibold text-[#1E1E20] mt-1">
                  🔄 一鍵再次展售（二級流通上架）
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRelistTarget(null)}
                className="text-sm text-[#5C6360] hover:text-[#1E1E20] cursor-pointer"
              >
                關閉 ✕
              </button>
            </div>

            {/* 唯讀鎖定原始建檔規格 */}
            <div className="rounded-xl border border-[#DDDAD3] bg-white p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#1E1E20]">
                  🔒 原始建檔與履歷（唯讀鎖定，不可竄改）
                </span>
                <span className="font-mono text-[#C63D2F]">
                  {relistTarget.artwork.artwork_id}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[#5C6360] pt-1">
                <p>
                  作品名稱：
                  <strong className="text-[#1E1E20]">
                    {relistTarget.artwork.title}
                  </strong>
                </p>
                <p>
                  創作者：
                  <strong className="text-[#1E1E20]">
                    {relistTarget.artwork.is_anonymous
                      ? "作者不詳 / 佚名"
                      : relistTarget.artwork.artist?.display_name}
                  </strong>
                </p>
                <p>
                  媒材尺寸：{relistTarget.artwork.medium} ·{" "}
                  {formatDimensions(relistTarget.artwork.dimensions)}
                </p>
                <p className="font-mono">
                  COA 編號：{relistTarget.artwork.coa_serial_number ?? "已存證"}
                </p>
              </div>
              <p className="text-[11px] text-[#5C6360] pt-1 border-t border-[#DDDAD3]">
                已綁定 {relistTarget.provenance_history.length}{" "}
                筆歷史流轉紀錄，審核通過上架後將自動通知{" "}
                {relistTarget.artwork.watchlistCount} 位追蹤買家。
              </p>
            </div>

            <form onSubmit={handleRelistSubmit} className="space-y-4">
              {/* 1. 本次轉售定價與即時分潤淨額試算 */}
              <div className="rounded-xl border border-[#DDDAD3] bg-white p-4 space-y-3">
                <label
                  htmlFor="relist-price"
                  className="block text-xs font-semibold text-[#1E1E20]"
                >
                  1. 本次轉售定價（NT$）
                </label>
                <input
                  id="relist-price"
                  type="number"
                  min={1000}
                  step={1000}
                  required
                  value={relistPrice}
                  onChange={(e) => setRelistPrice(e.target.value)}
                  className="w-full rounded-lg border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-base font-semibold text-[#1E1E20] focus:border-[#0B3D36] focus:bg-white focus:outline-none"
                />

                {/* 共用即時分潤與版稅試算元件 */}
                <PayoutCalculatorCard
                  price={relistPriceNum}
                  listingType="Platform_Relist"
                  hasLinkedArtist={!relistTarget.artwork.is_anonymous}
                />
              </div>

              {/* 2. 最新品況說明 */}
              <div className="space-y-1.5">
                <label
                  htmlFor="relist-condition"
                  className="block text-xs font-semibold text-[#1E1E20]"
                >
                  2. 最新品況說明 (Condition Report)
                </label>
                <textarea
                  id="relist-condition"
                  rows={3}
                  required
                  value={relistCondition}
                  onChange={(e) => setRelistCondition(e.target.value)}
                  className="w-full rounded-xl border border-[#DDDAD3] bg-white p-3 text-xs text-[#1E1E20] focus:border-[#0B3D36] focus:outline-none"
                />
              </div>

              {/* 3. R2 上傳最新實拍照 */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#1E1E20]">
                  3. 上傳最新實拍照（供 Admin 與原始建檔圖比對防掉包）
                </p>
                <ImageUploader
                  category="relist/verification"
                  artworkId={relistTarget.artwork.artwork_id}
                  multiple={true}
                  maxFiles={4}
                  onChange={setRelistPhotos}
                />
              </div>

              {relistError && (
                <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                  {relistError}
                </p>
              )}

              <p className="rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3.5 py-2.5 text-[11px] text-[#5C6360] leading-relaxed">
                送出二級展售申請即代表您同意{" "}
                <Link
                  href="/policies/terms-of-service"
                  onClick={() => setRelistTarget(null)}
                  className="text-[#C63D2F] font-medium underline underline-offset-2"
                >
                  使用者服務條款
                </Link>{" "}
                （含平台 15% 服務費與原創藝術家 8% 追續權版稅自動撥付）及{" "}
                <Link
                  href="/policies/returns-and-claims"
                  onClick={() => setRelistTarget(null)}
                  className="text-[#C63D2F] font-medium underline underline-offset-2"
                >
                  退換貨與理賠政策
                </Link>
                （含防掉包實品比對與防撞木箱出貨 SOP）。
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRelistTarget(null)}
                  className="rounded-full border border-[#DDDAD3] bg-white px-5 py-2.5 text-xs text-[#5C6360] hover:text-[#1E1E20] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={relistSubmitting}
                  className="rounded-full bg-[#C63D2F] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#A83226] disabled:opacity-60 cursor-pointer"
                >
                  {relistSubmitting
                    ? "送出審核中..."
                    : "送出二級展售申請（轉為 Under_Review）"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* 彈窗 B：預約本月換畫 (Monthly Swap) */}
      {/* ===================================================== */}
      {swapTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-[#DDDAD3] bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C63D2F] font-medium">
                  ANNUAL SWAP · SYNCHRONIZED LOGISTICS
                </p>
                <h3 className="font-serif-gallery text-xl font-semibold text-[#1E1E20] mt-1">
                  📅 預約本月換畫（送新畫＋收舊畫同步物流）
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSwapTarget(null)}
                className="text-sm text-[#5C6360] hover:text-[#1E1E20] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#5C6360]">
              即將歸還舊畫：《<strong>{swapTarget.log.artwork.title}</strong>
              》。以下已自動篩選符合您合約額度上限（
              <strong>
                {formatNTD(swapTarget.contract.tier_artwork_value_limit)}
              </strong>
              ）且目前可租賃的畫作：
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
              {eligibleSwapArtworks.map((cand) => {
                const selected = selectedSwapArtworkId === cand.artwork_id;
                return (
                  <button
                    key={cand.artwork_id}
                    type="button"
                    onClick={() => setSelectedSwapArtworkId(cand.artwork_id)}
                    className={`flex gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      selected
                        ? "border-[#C63D2F] bg-[#C63D2F]/5 ring-1 ring-[#C63D2F]"
                        : "border-[#DDDAD3] bg-[#F7F5EF] hover:border-[#0B3D36]"
                    }`}
                  >
                    {cand.primary_image_url && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={cand.primary_image_url}
                        alt={cand.title}
                        className="h-16 w-16 rounded-lg object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-serif-gallery text-sm font-semibold text-[#1E1E20] truncate">
                        {cand.title}
                      </p>
                      <p className="text-[11px] text-[#5C6360] truncate">
                        {cand.artist?.display_name ?? "原創藝術家"}
                      </p>
                      <p className="text-[11px] text-[#C63D2F] mt-1">
                        估值 {formatNTD(cand.activeListing?.price)} ·{" "}
                        {formatDimensions(cand.dimensions)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#DDDAD3]">
              <span className="text-xs text-[#5C6360]">
                確認後將扣減本月免費換畫額度 1 次（剩餘{" "}
                {swapTarget.contract.swap_quota_remaining} 次）
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSwapTarget(null)}
                  className="rounded-full border border-[#DDDAD3] px-4 py-2 text-xs text-[#5C6360] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="button"
                  disabled={!selectedSwapArtworkId || swapSubmitting}
                  onClick={handleSwapSubmit}
                  className="rounded-full bg-[#C63D2F] px-5 py-2 text-xs font-medium text-white hover:bg-[#A83226] disabled:opacity-50 cursor-pointer"
                >
                  {swapSubmitting ? "排程中..." : "確認預約同步換畫"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* 彈窗 C：以租代買 (Rent-to-Own) 100% 租金折抵試算 */}
      {/* ===================================================== */}
      {buyoutTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#DDDAD3] bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#C63D2F] font-medium">
                  RENT-TO-OWN · 100% CREDIT
                </p>
                <h3 className="font-serif-gallery text-xl font-semibold text-[#1E1E20] mt-1">
                  💎 以租代買折抵試算
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBuyoutTarget(null)}
                className="text-sm text-[#5C6360] hover:text-[#1E1E20] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="rounded-xl bg-[#F7F5EF] border border-[#DDDAD3] p-4 space-y-2.5 text-xs">
              <p className="font-serif-gallery text-base font-semibold text-[#1E1E20]">
                {buyoutTarget.log.artwork.title}
              </p>
              <div className="flex justify-between pt-2 border-t border-[#DDDAD3]">
                <span className="text-[#5C6360]">作品原始買斷定價</span>
                <span className="font-medium text-[#1E1E20]">
                  {formatNTD(buyoutTarget.log.artwork.activeListing?.price)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6360]">
                  100% 折抵累積已付租金
                </span>
                <span className="font-semibold text-emerald-700">
                  - {formatNTD(buyoutTarget.log.cumulative_rent_paid)}
                </span>
              </div>
              <div className="flex justify-between pt-2.5 border-t border-[#DDDAD3] text-sm">
                <span className="font-semibold text-[#1E1E20]">
                  本次應付買斷尾款
                </span>
                <span className="font-serif-gallery text-lg font-semibold text-[#C63D2F]">
                  {formatNTD(
                    Math.max(
                      0,
                      (buyoutTarget.log.artwork.activeListing?.price ?? 0) -
                        buyoutTarget.log.cumulative_rent_paid
                    )
                  )}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-[#5C6360] leading-relaxed">
              確認買斷後，作品狀態將立即轉為「私人收藏中 (`In_Collection`)」、所有權移轉至您的藏品庫，並永久寫入作品流轉履歷 (`Provenance_History`)。
            </p>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setBuyoutTarget(null)}
                className="rounded-full border border-[#DDDAD3] px-4 py-2 text-xs text-[#5C6360] cursor-pointer"
              >
                暫緩決定
              </button>
              <button
                type="button"
                disabled={buyoutSubmitting}
                onClick={handleBuyoutSubmit}
                className="rounded-full bg-[#C63D2F] px-5 py-2 text-xs font-medium text-white hover:bg-[#A83226] disabled:opacity-60 cursor-pointer"
              >
                {buyoutSubmitting ? "處理買斷中..." : "確認買斷並寫入流轉履歷"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* 彈窗 D：7 天鑑賞期退貨申請 */}
      {/* ===================================================== */}
      {returnOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#DDDAD3] bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-serif-gallery text-lg font-semibold text-[#1E1E20]">
              申請 7 天鑑賞期退貨 ({returnOrderId})
            </h3>
            <p className="text-xs text-[#5C6360]">
              平台將暫停託管撥款並通知專業藝術專車到府收件。請選擇退貨原因：
            </p>
            <select
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              className="w-full rounded-xl border border-[#DDDAD3] bg-[#F7F5EF] px-3 py-2.5 text-xs text-[#1E1E20]"
            >
              <option value="空間色調與預期不符">空間色調與預期不符</option>
              <option value="實際尺寸比例不合適">實際尺寸比例不合適</option>
              <option value="畫框或運輸過程發現細微受損">
                畫框或運輸過程發現細微受損
              </option>
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReturnOrderId(null)}
                className="rounded-full border border-[#DDDAD3] px-4 py-2 text-xs text-[#5C6360] cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  setReturnedOrderIds((prev) => [...prev, returnOrderId]);
                  setToast(
                    `已送出訂單 ${returnOrderId} 之 7 天鑑賞期退貨申請（原因：${returnReason}），託管款項已凍結保障。`
                  );
                  setReturnOrderId(null);
                }}
                className="rounded-full bg-[#C63D2F] px-5 py-2 text-xs font-medium text-white cursor-pointer"
              >
                確認申請退貨
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
