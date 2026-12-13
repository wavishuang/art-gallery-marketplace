import { getDashboardPortalData } from "@/lib/portals";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export const dynamic = "force-dynamic";

interface DashboardPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const [data, params] = await Promise.all([
    getDashboardPortalData(),
    searchParams,
  ]);
  const validTabs = ["watchlist", "collection", "rental", "orders"] as const;
  const initialTab = validTabs.includes(
    params.tab as (typeof validTabs)[number]
  )
    ? (params.tab as (typeof validTabs)[number])
    : "watchlist";

  return (
    <main className="min-h-screen bg-[#F7F5EF]">
      <DashboardClient initialData={data} initialTab={initialTab} />
    </main>
  );
}
