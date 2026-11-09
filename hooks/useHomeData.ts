import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { CACHE_KEYS, getCache, setCache } from "@/lib/cache";
import { getMyProfile, UserProfile } from "@/lib/profile";
import {
  getPublicResearch,
  getResearchStats,
  ResearchItem,
} from "@/lib/research";
import { supabase } from "@/lib/supabase";
import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

// รูปร่างตรงกับ RPC get_rating_stats() — .single() บน rpc() ที่ไม่มี generated types
// infer เป็น {} เฉยๆ จึงต้อง cast ตรงนี้
type RatingStats = { avg_score: number; rating_count: number };

// ตรรกะโหลดข้อมูลของหน้าแรก: สถิติ, ยอดนิยม, ล่าสุด, คะแนน, โปรไฟล์ + cache ตอนออฟไลน์
// (ย้ายมาจาก app/(tabs)/index.tsx ไม่เปลี่ยนโค้ด)
export function useHomeData(session: Session | null | undefined) {
  const { isOnline } = useNetworkStatus();

  const [stats, setStats] = useState({
    research: 0,
    categories: 0,
    organizations: 0,
  });
  const [popular, setPopular] = useState<ResearchItem[]>([]);
  const [popularTotal, setPopularTotal] = useState(0);
  const [latest, setLatest] = useState<ResearchItem[]>([]);
  const [latestTotal, setLatestTotal] = useState(0);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  // rating state: researchId → { avg, count }
  const [ratings, setRatings] = useState<
    Record<string, { avg: number; count: number }>
  >({});
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (isOnline) {
      // online: fetch จริง แล้ว cache
      getResearchStats()
        .then((data) => {
          setStats(data);
          setCache(CACHE_KEYS.HOME_STATS, data);
        })
        .catch(console.error);

      getPublicResearch({ limit: 10, sort: "views" })
        .then(({ data, count }) => {
          setPopular(data);
          setPopularTotal(count);
          loadRatings(data);
          setCache(CACHE_KEYS.HOME_POPULAR, { data, count });
        })
        .catch(console.error);

      getPublicResearch({ limit: 10, sort: "latest" })
        .then(({ data, count }) => {
          setLatest(data);
          setLatestTotal(count);
          loadRatings(data);
          setCache(CACHE_KEYS.HOME_LATEST, { data, count });
        })
        .catch(console.error);
    } else {
      // offline: โหลดจาก cache
      getCache<typeof stats>(CACHE_KEYS.HOME_STATS).then((cached) => {
        if (cached) setStats(cached);
      });
      getCache<{ data: ResearchItem[]; count: number }>(
        CACHE_KEYS.HOME_POPULAR,
      ).then((cached) => {
        if (cached) {
          setPopular(cached.data);
          setPopularTotal(cached.count);
        }
      });
      getCache<{ data: ResearchItem[]; count: number }>(
        CACHE_KEYS.HOME_LATEST,
      ).then((cached) => {
        if (cached) {
          setLatest(cached.data);
          setLatestTotal(cached.count);
        }
      });
    }
  }, [isOnline]);

  useEffect(() => {
    if (session) getMyProfile().then(setProfile);
    else setProfile(null);
  }, [session]);

  async function onRefresh() {
    setRefreshing(true);
    try {
      await Promise.all([
        getResearchStats().then(setStats),
        getPublicResearch({ limit: 10, sort: "views" }).then(
          ({ data, count }) => {
            setPopular(data);
            setPopularTotal(count);
            loadRatings(data);
          },
        ),
        getPublicResearch({ limit: 10, sort: "latest" }).then(
          ({ data, count }) => {
            setLatest(data);
            setLatestTotal(count);
            loadRatings(data);
          },
        ),
      ]);
    } catch (err) {
      console.error(err);
    }
    setRefreshing(false);
  }

  async function loadRatings(items: ResearchItem[]) {
    const results = await Promise.all(
      items.map((item) =>
        supabase
          .rpc("get_rating_stats", { p_research_id: item.id })
          .single()
          .then(({ data }) => ({
            id: item.id,
            data: data as unknown as RatingStats | null,
          })),
      ),
    );
    setRatings((prev) => {
      const next = { ...prev };
      for (const { id, data: stats } of results) {
        if (stats) {
          next[id] = {
            avg: Number(stats.avg_score) ?? 0,
            count: stats.rating_count ?? 0,
          };
        }
      }
      return next;
    });
  }

  return {
    stats,
    popular,
    popularTotal,
    latest,
    latestTotal,
    profile,
    ratings,
    refreshing,
    onRefresh,
  };
}
