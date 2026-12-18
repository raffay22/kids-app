"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ParentalGate from "@/components/ParentalGate";
import { useAuth } from "@/components/AuthProvider";
import { hasAdFreeAccess, OPEN_ACCESS_TEST_MODE } from "@/lib/membership";
import {
  buildBrandClickUrl,
  type BrandAd,
  type BrandAdPlacementId,
} from "@/utils/brandAds";
import { createClient } from "@/utils/supabase/client";

type BannerAdProps = {
  /** Which inventory slot to fill — each slot can run a different brand creative. */
  placement: BrandAdPlacementId | string | (BrandAdPlacementId | string)[];
  className?: string;
};

const AD_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const adCache = new Map<string, { rows: BrandAd[]; fetchedAt: number }>();
const inFlightAdRequests = new Map<string, Promise<BrandAd[]>>();

async function fetchActiveBrandAdsCached(placements: string[]): Promise<BrandAd[]> {
  const cacheKey = [...placements].sort().join("|");
  const now = Date.now();
  const cached = adCache.get(cacheKey);
  if (cached && now - cached.fetchedAt < AD_CACHE_TTL_MS) {
    return cached.rows;
  }

  const existingPromise = inFlightAdRequests.get(cacheKey);
  if (existingPromise) {
    return existingPromise;
  }

  const req = (async () => {
    try {
      const supabase = createClient();
      // Prefer display-only RPC (migration 029) so sponsor email/rent/proof_token stay private
      let rows: BrandAd[] = [];
      const rpcRes = await supabase.rpc("get_active_brand_ads", {
        p_placements: placements,
      });
      if (!rpcRes.error && Array.isArray(rpcRes.data)) {
        rows = rpcRes.data as BrandAd[];
      } else {
        const { data, error } = await supabase
          .from("brand_ads")
          .select(
            "id, brand_name, headline, media_type, media_url, click_url, whatsapp_phone, whatsapp_message, placement, target_page_route, banner_position, is_active, sort_order, starts_at, ends_at",
          )
          .in("placement", placements)
          .eq("is_active", true)
          .order("sort_order", { ascending: true });
        if (!error && Array.isArray(data)) {
          rows = data as BrandAd[];
        }
      }
      adCache.set(cacheKey, { rows, fetchedAt: Date.now() });
      return rows;
    } catch {
      return [];
    } finally {
      inFlightAdRequests.delete(cacheKey);
    }
  })();

  inFlightAdRequests.set(cacheKey, req);
  return req;
}

function pickAd(ads: BrandAd[]): BrandAd | null {
  if (!ads.length) return null;
  // Stable daily rotate among ads sharing this placement
  const day = Math.floor(Date.now() / 86_400_000);
  return ads[day % ads.length] ?? ads[0];
}

/**
 * Custom brand banner (image or video) from Supabase `brand_ads`.
 * Not Google AdSense — creatives + links managed in /admin → Brand Ads.
 */
export default function BannerAd({ placement, className = "" }: BannerAdProps) {
  const { profile } = useAuth();
  const [ad, setAd] = useState<BrandAd | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const impressed = useRef(false);
  const rootRef = useRef<HTMLElement | null>(null);

  const hideForPaid =
    OPEN_ACCESS_TEST_MODE || hasAdFreeAccess(profile);

  const placementKey = Array.isArray(placement) ? placement.join(",") : String(placement ?? "");

  useEffect(() => {
    if (hideForPaid || !placementKey) {
      setAd(null);
      return;
    }

    let cancelled = false;
    const placements = Array.isArray(placement)
      ? placement.map(String)
      : [String(placement)];

    (async () => {
      try {
        const rows = await fetchActiveBrandAdsCached(placements);
        if (cancelled) return;
        if (!rows.length) {
          setAd(null);
          return;
        }
        // Prefer exact first placement match if present, else fallback to broader match
        const preferred = rows.filter((row) => row.placement === placements[0]);
        const pool = preferred.length ? preferred : rows;
        setAd(pickAd(pool));
      } catch {
        if (!cancelled) setAd(null);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [placementKey, hideForPaid]);

  useEffect(() => {
    impressed.current = false;
  }, [ad?.id]);

  useEffect(() => {
    if (!ad || !rootRef.current) return;
    const el = rootRef.current;
    const obs = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.4);
        if (!hit || impressed.current) return;
        impressed.current = true;
        try {
          const supabase = createClient();
          void supabase.rpc("increment_ad_impression", { p_ad_id: ad.id });
        } catch {
          /* ignore */
        }
      },
      { threshold: [0.4] },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ad]);

  const destination = useMemo(() => (ad ? buildBrandClickUrl(ad) : null), [ad]);

  const openDestination = useCallback(() => {
    if (!ad || !destination) return;
    try {
      const supabase = createClient();
      void supabase.rpc("increment_ad_click", { p_ad_id: ad.id });
    } catch {
      /* ignore */
    }
    window.open(destination, "_blank", "noopener,noreferrer");
  }, [ad, destination]);

  // Collapse to 0px only for ad-free accounts (Full Membership / admin / test mode)
  if (hideForPaid) return null;

  // Reserve a fixed min-h slot for Free & Basic Pro users to prevent layout shift (CLS)
  if (!ad) {
    return (
      <div
        aria-hidden
        className={`mx-auto my-3 min-h-[148px] w-full max-w-xl sm:min-h-[210px] ${className}`}
      />
    );
  }

  return (
    <>
      <aside
        ref={rootRef}
        aria-label={`Sponsored: ${ad.brand_name}`}
        className={`relative mx-auto my-3 min-h-[148px] w-full max-w-xl overflow-hidden rounded-2xl border-2 border-amber-100 bg-white shadow-md sm:min-h-[210px] ${className}`}
      >
        <span className="absolute right-2 top-2 z-10 rounded-md bg-slate-900/70 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
          Ad
        </span>
        <button
          type="button"
          onClick={() => {
            if (!destination) return;
            setGateOpen(true);
          }}
          className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          {ad.media_type === "video" ? (
            <video
              src={ad.media_url}
              className="aspect-[16/5] w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              poster=""
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={ad.media_url}
              alt={ad.headline || ad.brand_name}
              className="aspect-[16/5] w-full object-cover"
            />
          )}
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-amber-700">{ad.brand_name}</p>
              {ad.headline ? (
                <p className="truncate text-sm font-extrabold text-slate-800">{ad.headline}</p>
              ) : null}
            </div>
            <span className="shrink-0 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-white">
              {ad.whatsapp_phone ? "WhatsApp" : "Open"}
            </span>
          </div>
        </button>
      </aside>

      <ParentalGate
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onSuccess={openDestination}
        title="Parent check to open brand link"
      />
    </>
  );
}
