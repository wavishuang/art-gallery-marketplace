import { getAllArtworksForStorefront } from "@/lib/artworks";
import {
  ExploreClient,
  type ExploreInitialFilters,
} from "@/components/explore/ExploreClient";

export const dynamic = "force-dynamic";

interface ExplorePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstString(val: string | string[] | undefined): string | undefined {
  if (typeof val === "string") return val;
  if (Array.isArray(val) && typeof val[0] === "string") return val[0];
  return undefined;
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const [artworks, params] = await Promise.all([
    getAllArtworksForStorefront(),
    searchParams,
  ]);

  const initialFilters: ExploreInitialFilters = {
    q: firstString(params.q),
    rentable: firstString(params.rentable) === "1",
    source: firstString(params.source),
    medium: firstString(params.medium),
    size: firstString(params.size),
    status: firstString(params.status),
    color: firstString(params.color),
    watchlist: firstString(params.watchlist) === "1",
  };

  const filterKey = JSON.stringify(initialFilters);

  return (
    <main className="min-h-screen bg-[#FAF9F6]">
      <ExploreClient
        key={filterKey}
        artworks={artworks}
        initialFilters={initialFilters}
      />
    </main>
  );
}
