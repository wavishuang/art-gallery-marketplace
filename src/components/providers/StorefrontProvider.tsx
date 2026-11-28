"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface CartItem {
  artwork_id: string;
  title: string;
  artistName: string;
  price: number;
  imageUrl: string | null;
  mode: "buy" | "rent";
  monthlyRent?: number | null;
  shippingLabel?: string;
  shippingFee?: number;
}

interface StorefrontContextValue {
  watchlistIds: string[];
  interestIds: string[];
  countsByArtwork: Record<string, number>;
  cartItems: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  toggleWatchlist: (artworkId: string) => Promise<{
    watching: boolean;
    totalWatchCount: number;
  } | null>;
  submitInterest: (
    artworkId: string,
    message: string,
    action?: "express_interest" | "rofr_request"
  ) => Promise<boolean>;
  addToCart: (item: CartItem) => void;
  removeFromCart: (artworkId: string) => void;
  getWatchCount: (artworkId: string, fallbackCount: number) => number;
}

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

const CART_STORAGE_KEY = "mojing_gallery_cart_v1";

export function StorefrontProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [watchlistIds, setWatchlistIds] = useState<string[]>([]);
  const [interestIds, setInterestIds] = useState<string[]>([]);
  const [countsByArtwork, setCountsByArtwork] = useState<Record<string, number>>(
    {}
  );
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // 初始化載入 Supabase 追蹤清單與本地購物車
  useEffect(() => {
    let active = true;
    fetch("/api/watchlists")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            artworkIds?: string[];
            interestArtworkIds?: string[];
            countsByArtwork?: Record<string, number>;
          } | null
        ) => {
          if (!active || !data) return;
          setWatchlistIds(data.artworkIds ?? []);
          setInterestIds(data.interestArtworkIds ?? []);
          setCountsByArtwork(data.countsByArtwork ?? {});
        }
      )
      .catch(() => {
        // 靜默處理，等待下次操作同步
      });

    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(CART_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as CartItem[];
          if (Array.isArray(parsed)) {
            setCartItems(parsed);
          }
        }
      } catch {
        // ignore
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const persistCart = useCallback((next: CartItem[]) => {
    setCartItems(next);
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const toggleWatchlist = useCallback(async (artworkId: string) => {
    try {
      const res = await fetch("/api/watchlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artworkId, action: "toggle" }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        watching: boolean;
        totalWatchCount: number;
      };

      setWatchlistIds((prev) =>
        data.watching
          ? Array.from(new Set([...prev, artworkId]))
          : prev.filter((id) => id !== artworkId)
      );
      if (!data.watching) {
        setInterestIds((prev) => prev.filter((id) => id !== artworkId));
      }
      setCountsByArtwork((prev) => ({
        ...prev,
        [artworkId]: data.totalWatchCount,
      }));
      return data;
    } catch {
      return null;
    }
  }, []);

  const submitInterest = useCallback(
    async (
      artworkId: string,
      message: string,
      action: "express_interest" | "rofr_request" = "express_interest"
    ) => {
      try {
        const res = await fetch("/api/watchlists", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            artworkId,
            action,
            interestMessage: message,
          }),
        });
        if (!res.ok) return false;
        const data = (await res.json()) as {
          watching: boolean;
          expressedInterest: boolean;
          totalWatchCount: number;
        };
        setWatchlistIds((prev) => Array.from(new Set([...prev, artworkId])));
        if (data.expressedInterest) {
          setInterestIds((prev) => Array.from(new Set([...prev, artworkId])));
        }
        setCountsByArtwork((prev) => ({
          ...prev,
          [artworkId]: data.totalWatchCount,
        }));
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  const addToCart = useCallback(
    (item: CartItem) => {
      setCartItems((prev) => {
        const filtered = prev.filter((c) => c.artwork_id !== item.artwork_id);
        const next = [...filtered, item];
        try {
          window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      setIsCartOpen(true);
    },
    []
  );

  const removeFromCart = useCallback(
    (artworkId: string) => {
      const next = cartItems.filter((c) => c.artwork_id !== artworkId);
      persistCart(next);
    },
    [cartItems, persistCart]
  );

  const getWatchCount = useCallback(
    (artworkId: string, fallbackCount: number) => {
      if (artworkId in countsByArtwork) {
        return countsByArtwork[artworkId];
      }
      return fallbackCount;
    },
    [countsByArtwork]
  );

  return (
    <StorefrontContext.Provider
      value={{
        watchlistIds,
        interestIds,
        countsByArtwork,
        cartItems,
        isCartOpen,
        setIsCartOpen,
        toggleWatchlist,
        submitInterest,
        addToCart,
        removeFromCart,
        getWatchCount,
      }}
    >
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error("useStorefront must be used inside StorefrontProvider");
  }
  return ctx;
}
