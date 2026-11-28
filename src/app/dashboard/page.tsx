import { getDashboardPortalData } from "@/lib/portals";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await getDashboardPortalData();
  return (
    <main className="min-h-screen bg-[#FAF9F6]">
      <DashboardClient initialData={data} />
    </main>
  );
}
