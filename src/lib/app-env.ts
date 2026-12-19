export type AppEnvStage = "DEV" | "UAT" | "PRD";

export interface AppEnvConfig {
  stage: AppEnvStage;
  label: string;
  shortLabel: string;
  description: string;
  /** 是否啟用付費第三方金流（PRD 為 true；DEV 與 UAT 採純銀行匯款人工核帳） */
  enablePaidPaymentGateway: boolean;
  /** 前台導覽列是否顯示環境標示徽章（PRD 正式版自動隱藏） */
  showStorefrontBadge: boolean;
  lightBadgeClass: string;
  dotClass: string;
}

/**
 * 支援三階段環境代碼（DEV / UAT / PRD），並向下相容舊版 UAT_FREE / UAT_PAID 值
 */
const VALID_STAGES: Record<string, AppEnvStage> = {
  DEV: "DEV",
  DEVELOPMENT: "DEV",
  UAT: "UAT",
  UAT_FREE: "UAT",
  "UAT-FREE": "UAT",
  UAT_PAID: "UAT",
  "UAT-PAID": "UAT",
  PRD: "PRD",
  PROD: "PRD",
  PRODUCTION: "PRD",
};

export function resolveAppEnvStage(raw?: string | null): AppEnvStage {
  const candidate =
    raw ??
    process.env.APP_ENV ??
    process.env.NEXT_PUBLIC_APP_ENV ??
    "DEV";
  const normalized = candidate.trim().toUpperCase();
  return VALID_STAGES[normalized] ?? "DEV";
}

export function getAppEnvConfig(raw?: string | null): AppEnvConfig {
  const stage = resolveAppEnvStage(raw);

  switch (stage) {
    case "DEV":
      return {
        stage: "DEV",
        label: "DEV 開發版",
        shortLabel: "DEV",
        description: "本機開發環境（免費資源・銀行匯款人工核帳）",
        enablePaidPaymentGateway: false,
        showStorefrontBadge: true,
        lightBadgeClass: "border-amber-300 bg-amber-50 text-amber-900",
        dotClass: "bg-amber-500",
      };

    case "UAT":
      return {
        stage: "UAT",
        label: "UAT 驗收測試版",
        shortLabel: "UAT",
        description:
          "驗收測試環境（Supabase Free artinto-uat・Cloudflare R2 + Images・銀行匯款人工核帳）",
        enablePaidPaymentGateway: false,
        showStorefrontBadge: true,
        lightBadgeClass: "border-sky-300 bg-sky-50 text-sky-900",
        dotClass: "bg-sky-500",
      };

    case "PRD":
      return {
        stage: "PRD",
        label: "PRD 正式版",
        shortLabel: "PRD",
        description: "墨白朱青｜ARTINTO 空間美學線上藝廊正式營運環境",
        enablePaidPaymentGateway: true,
        showStorefrontBadge: false,
        lightBadgeClass: "border-emerald-300 bg-emerald-50 text-emerald-900",
        dotClass: "bg-emerald-500",
      };
  }
}
