export type AppEnvStage = "DEV" | "UAT_FREE" | "UAT_PAID" | "PRD";

export interface AppEnvConfig {
  stage: AppEnvStage;
  label: string;
  shortLabel: string;
  description: string;
  /** 是否啟用付費第三方金流（UAT_PAID 與 PRD 為 true；DEV 與 UAT_FREE 採純銀行匯款人工核帳） */
  enablePaidPaymentGateway: boolean;
  /** 前台導覽列是否顯示環境標示徽章（PRD 正式版自動隱藏） */
  showStorefrontBadge: boolean;
  lightBadgeClass: string;
  dotClass: string;
}

const VALID_STAGES: Record<string, AppEnvStage> = {
  DEV: "DEV",
  DEVELOPMENT: "DEV",
  UAT_FREE: "UAT_FREE",
  "UAT-FREE": "UAT_FREE",
  UAT_PAID: "UAT_PAID",
  "UAT-PAID": "UAT_PAID",
  PRD: "PRD",
  PROD: "PRD",
  PRODUCTION: "PRD",
};

export function resolveAppEnvStage(raw?: string | null): AppEnvStage {
  const candidate =
    raw ??
    process.env.NEXT_PUBLIC_APP_ENV ??
    process.env.APP_ENV ??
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

    case "UAT_FREE":
      return {
        stage: "UAT_FREE",
        label: "UAT 免費封測",
        shortLabel: "UAT-FREE",
        description: "種子用戶封測版（零月費資源・銀行匯款人工核帳）",
        enablePaidPaymentGateway: false,
        showStorefrontBadge: true,
        lightBadgeClass: "border-sky-300 bg-sky-50 text-sky-900",
        dotClass: "bg-sky-500",
      };

    case "UAT_PAID":
      return {
        stage: "UAT_PAID",
        label: "UAT 付費驗收",
        shortLabel: "UAT-PAID",
        description: "準正式環境（含付費雲端與第三方金流驗收）",
        enablePaidPaymentGateway: true,
        showStorefrontBadge: true,
        lightBadgeClass: "border-violet-300 bg-violet-50 text-violet-900",
        dotClass: "bg-violet-500",
      };

    case "PRD":
      return {
        stage: "PRD",
        label: "PRD 正式版",
        shortLabel: "PRD",
        description: "墨白朱青當代藝術畫廊正式營運環境",
        enablePaidPaymentGateway: true,
        showStorefrontBadge: false,
        lightBadgeClass: "border-emerald-300 bg-emerald-50 text-emerald-900",
        dotClass: "bg-emerald-500",
      };
  }
}
