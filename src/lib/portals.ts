import { prisma } from "@/lib/prisma";
import { getAllArtworksForStorefront } from "@/lib/artworks";
import { getOrdersList } from "@/lib/orders";
import type { OrderDTO } from "@/lib/bank-info";
import type { ArtworkDTO, ProvenanceDTO } from "@/types/artwork";
import type { Prisma } from "@prisma/client";

type WatchRow = Prisma.Artwork_WatchlistsGetPayload<Record<string, never>>;
type ProvenanceRow = Prisma.Provenance_HistoryGetPayload<Record<string, never>>;
type RentalLogRow = Prisma.Rental_Item_LogsGetPayload<Record<string, never>>;
type RentalContractWithLogs = Prisma.Rental_ContractsGetPayload<{
  include: {
    rental_item_logs: true;
  };
}>;
type StudioRentalLogRow = Prisma.Rental_Item_LogsGetPayload<{
  include: {
    artwork: {
      select: {
        artwork_id: true;
        title: true;
        current_owner_id: true;
      };
    };
  };
}>;

export interface DashboardWatchItemDTO {
  watch_id: string;
  user_id: string;
  artwork_id: string;
  notify_on_relist: boolean;
  notify_on_price_drop: boolean;
  notify_on_rent_return: boolean;
  has_expressed_interest: boolean;
  interest_message: string | null;
  created_at: string;
  artwork: ArtworkDTO;
}

export interface DashboardCollectionItemDTO {
  artwork: ArtworkDTO;
  provenance_history: ProvenanceDTO[];
  interestMessages: { user_id: string; message: string | null; created_at: string }[];
}

export interface DashboardRentalLogDTO {
  log_id: string;
  contract_id: string;
  artwork_id: string;
  rent_start_date: string;
  expected_return_date: string | null;
  actual_return_date: string | null;
  cumulative_rent_paid: number;
  buyout_credit_rate: number;
  rofr_notice_sent_at: string | null;
  rofr_expires_at: string | null;
  swap_status: string;
  packing_proof_photos: string[];
  artwork: ArtworkDTO;
}

export interface DashboardRentalContractDTO {
  contract_id: string;
  renter_user_id: string;
  plan_type: "Monthly_Single" | "Annual_Swap";
  tier_artwork_value_limit: number;
  start_date: string;
  end_date: string | null;
  swap_quota_remaining: number;
  deposit_amount: number;
  status: string;
  logs: DashboardRentalLogDTO[];
}

export interface DashboardPortalData {
  watchItems: DashboardWatchItemDTO[];
  collectionItems: DashboardCollectionItemDTO[];
  rentalContracts: DashboardRentalContractDTO[];
  availableSwapCandidates: ArtworkDTO[];
  orders: OrderDTO[];
}

export interface StudioArtistOption {
  artist_id: string;
  display_name: string;
  location: string | null;
  linked_seller_id: string | null;
}

export interface StudioPortalData {
  artworks: ArtworkDTO[];
  artists: StudioArtistOption[];
  rentalLogs: {
    log_id: string;
    artwork_id: string;
    artwork_title: string;
    owner_id: string | null;
    rent_start_date: string;
    cumulative_rent_paid: number;
    swap_status: string;
  }[];
}

export async function getDashboardPortalData(): Promise<DashboardPortalData> {
  const allArtworks = await getAllArtworksForStorefront();
  const [watches, contracts, provenanceAll, orders]: [
    WatchRow[],
    RentalContractWithLogs[],
    ProvenanceRow[],
    OrderDTO[],
  ] = await Promise.all([
    prisma.artwork_Watchlists.findMany({
      orderBy: { created_at: "desc" },
    }),
    prisma.rental_Contracts.findMany({
      include: {
        rental_item_logs: {
          orderBy: { created_at: "desc" },
        },
      },
      orderBy: { created_at: "desc" },
    }),
    prisma.provenance_History.findMany({
      orderBy: { event_date: "desc" },
    }),
    getOrdersList(),
  ]);

  const interestsAll: WatchRow[] = watches.filter(
    (w: WatchRow) => w.has_expressed_interest
  );

  const artworkMap = new Map<string, ArtworkDTO>();
  for (const aw of allArtworks) {
    artworkMap.set(aw.artwork_id, aw);
  }

  const watchItems: DashboardWatchItemDTO[] = watches
    .map((w: WatchRow): DashboardWatchItemDTO | null => {
      const artwork = artworkMap.get(w.artwork_id);
      if (!artwork) return null;
      return {
        watch_id: w.watch_id,
        user_id: w.user_id,
        artwork_id: w.artwork_id,
        notify_on_relist: w.notify_on_relist,
        notify_on_price_drop: w.notify_on_price_drop,
        notify_on_rent_return: w.notify_on_rent_return,
        has_expressed_interest: w.has_expressed_interest,
        interest_message: w.interest_message,
        created_at: w.created_at.toISOString(),
        artwork,
      };
    })
    .filter(
      (x: DashboardWatchItemDTO | null): x is DashboardWatchItemDTO =>
        x !== null
    );

  // 藏品庫：包含 In_Collection 與正在審核二次展售的藏家作品
  const collectionArtworks: ArtworkDTO[] = allArtworks.filter(
    (a: ArtworkDTO) =>
      a.current_status === "In_Collection" ||
      (a.current_status === "Under_Review" &&
        a.activeListing?.listing_type === "Platform_Relist")
  );

  const collectionItems: DashboardCollectionItemDTO[] = collectionArtworks.map(
    (artwork: ArtworkDTO): DashboardCollectionItemDTO => ({
      artwork,
      provenance_history: provenanceAll
        .filter((p: ProvenanceRow) => p.artwork_id === artwork.artwork_id)
        .map(
          (p: ProvenanceRow): ProvenanceDTO => ({
            history_id: p.history_id,
            event_date: p.event_date.toISOString(),
            event_type: p.event_type,
            owner_display_label: p.owner_display_label,
            note: p.note,
          })
        ),
      interestMessages: interestsAll
        .filter((i: WatchRow) => i.artwork_id === artwork.artwork_id)
        .map((i: WatchRow) => ({
          user_id: i.user_id,
          message: i.interest_message,
          created_at: i.created_at.toISOString(),
        })),
    })
  );

  const rentalContracts: DashboardRentalContractDTO[] = contracts.map(
    (c: RentalContractWithLogs): DashboardRentalContractDTO => ({
      contract_id: c.contract_id,
      renter_user_id: c.renter_user_id,
      plan_type: c.plan_type,
      tier_artwork_value_limit: Number(c.tier_artwork_value_limit),
      start_date: c.start_date.toISOString(),
      end_date: c.end_date ? c.end_date.toISOString() : null,
      swap_quota_remaining: c.swap_quota_remaining,
      deposit_amount: Number(c.deposit_amount),
      status: c.status,
      logs: c.rental_item_logs
        .map((l: RentalLogRow): DashboardRentalLogDTO | null => {
          const artwork = artworkMap.get(l.artwork_id);
          if (!artwork) return null;
          return {
            log_id: l.log_id,
            contract_id: l.contract_id,
            artwork_id: l.artwork_id,
            rent_start_date: l.rent_start_date.toISOString(),
            expected_return_date: l.expected_return_date
              ? l.expected_return_date.toISOString()
              : null,
            actual_return_date: l.actual_return_date
              ? l.actual_return_date.toISOString()
              : null,
            cumulative_rent_paid: Number(l.cumulative_rent_paid),
            buyout_credit_rate: Number(l.buyout_credit_rate),
            rofr_notice_sent_at: l.rofr_notice_sent_at
              ? l.rofr_notice_sent_at.toISOString()
              : null,
            rofr_expires_at: l.rofr_expires_at
              ? l.rofr_expires_at.toISOString()
              : null,
            swap_status: String(l.swap_status),
            packing_proof_photos: l.packing_proof_photos,
            artwork,
          };
        })
        .filter(
          (x: DashboardRentalLogDTO | null): x is DashboardRentalLogDTO =>
            x !== null
        ),
    })
  );

  const availableSwapCandidates: ArtworkDTO[] = allArtworks.filter(
    (a: ArtworkDTO) => a.current_status === "Available" && a.is_rentable
  );

  return {
    watchItems,
    collectionItems,
    rentalContracts,
    availableSwapCandidates,
    orders,
  };
}

export async function getStudioPortalData(): Promise<StudioPortalData> {
  const [artworks, artists, logs]: [
    ArtworkDTO[],
    StudioArtistOption[],
    StudioRentalLogRow[],
  ] = await Promise.all([
    getAllArtworksForStorefront(),
    prisma.artists_Directory.findMany({
      select: {
        artist_id: true,
        display_name: true,
        location: true,
        linked_seller_id: true,
      },
      orderBy: { artist_id: "asc" },
    }),
    prisma.rental_Item_Logs.findMany({
      include: {
        artwork: {
          select: {
            artwork_id: true,
            title: true,
            current_owner_id: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
    }),
  ]);

  return {
    artworks,
    artists,
    rentalLogs: logs.map((l: StudioRentalLogRow) => ({
      log_id: l.log_id,
      artwork_id: l.artwork_id,
      artwork_title: l.artwork.title,
      owner_id: l.artwork.current_owner_id,
      rent_start_date: l.rent_start_date.toISOString(),
      cumulative_rent_paid: Number(l.cumulative_rent_paid),
      swap_status: l.swap_status,
    })),
  };
}
