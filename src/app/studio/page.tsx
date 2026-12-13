import { getStudioPortalData } from "@/lib/portals";
import { StudioClient } from "@/components/studio/StudioClient";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
  const data = await getStudioPortalData();
  return (
    <main className="min-h-screen bg-[#F7F5EF]">
      <StudioClient initialData={data} />
    </main>
  );
}
