import { useEffect, useState } from 'react';
import { supabase, type Series, type Book, type CinemaVideo, type Game, type SiteSection, type SiteAsset, type SiteSetting } from '@/lib/supabase';
import { getCached, setCached } from '@/lib/cache';
import { contentFromSettings } from '@/lib/content';

export function useSiteSections() {
  const [sections, setSections] = useState<SiteSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cacheKey = 'site_sections';
    const cached = getCached<SiteSection[]>(cacheKey);
    if (cached) {
      setSections(cached);
      setLoading(false);
      return;
    }
    (async () => {
      const { data, error } = await supabase
        .from('site_sections')
        .select('*')
        .order('display_order', { ascending: true });
      if (!error && data) {
        setSections(data as SiteSection[]);
        setCached(cacheKey, data as SiteSection[]);
      }
      setLoading(false);
    })();
  }, []);

  return { sections, loading };
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSetting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      const { data, error } = await supabase.from('site_settings').select('*');
      if (!error && data) {
        setSettings(data as SiteSetting[]);
        setCached('site_settings', data as SiteSetting[]);
      }
      setLoading(false);
    };

    const handleSettingsUpdate = () => {
      setLoading(true);
      void loadSettings();
    };

    const cached = getCached<SiteSetting[]>('site_settings');
    if (cached) {
      setSettings(cached);
      setLoading(false);
    } else {
      void loadSettings();
    }
    window.addEventListener('site-settings-updated', handleSettingsUpdate);
    return () => window.removeEventListener('site-settings-updated', handleSettingsUpdate);
  }, []);

  return { settings, loading };
}

export function useSiteContent() {
  const { settings, loading } = useSiteSettings();
  return { content: contentFromSettings(settings), loading };
}

export function useSiteAssets() {
  const [assets, setAssets] = useState<Record<string, SiteAsset>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAssets = async () => {
      const { data, error } = await supabase.from('site_assets').select('*');
      if (!error && data) {
        const map: Record<string, SiteAsset> = {};
        for (const asset of data as SiteAsset[]) map[asset.slot] = asset;
        setAssets(map);
        setCached('site_assets', map);
      }
      setLoading(false);
    };

    const handleAssetsUpdate = () => {
      setLoading(true);
      void loadAssets();
    };

    const cached = getCached<Record<string, SiteAsset>>('site_assets');
    if (cached) {
      setAssets(cached);
      setLoading(false);
    } else {
      void loadAssets();
    }
    window.addEventListener('site-assets-updated', handleAssetsUpdate);
    return () => window.removeEventListener('site-assets-updated', handleAssetsUpdate);
  }, []);

  return { assets, loading };
}

export function useSeries(level?: string) {
  const [series, setSeries] = useState<Series[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cacheKey = `series:${level ?? 'all'}`;
    const cached = getCached<Series[]>(cacheKey);
    if (cached) {
      setSeries(cached);
      setLoading(false);
      return;
    }
    (async () => {
      let query = supabase.from('series').select('*').order('display_order', { ascending: true });
      if (level) query = query.eq('cefr_level', level);
      const { data, error } = await query;
      if (!error && data) {
        setSeries(data as Series[]);
        setCached(cacheKey, data as Series[]);
      }
      setLoading(false);
    })();
  }, [level]);

  return { series, loading };
}

export function useBooks(seriesId?: string) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cacheKey = `books:${seriesId ?? 'all'}`;
    const cached = getCached<Book[]>(cacheKey);
    if (cached) {
      setBooks(cached);
      setLoading(false);
      return;
    }
    (async () => {
      let query = supabase
        .from('books')
        .select('*')
        .eq('is_published', true)
        .order('display_order', { ascending: true });
      if (seriesId) query = query.eq('series_id', seriesId);
      const { data, error } = await query;
      if (!error && data) {
        setBooks(data as Book[]);
        setCached(cacheKey, data as Book[]);
      }
      setLoading(false);
    })();
  }, [seriesId]);

  return { books, loading };
}

export function useCinemaVideos(page = 1, perPage = 12, category?: string) {
  const [videos, setVideos] = useState<CinemaVideo[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cacheKey = `cinema:${category ?? 'all'}:${page}:${perPage}`;
    const cached = getCached<{ videos: CinemaVideo[]; total: number }>(cacheKey);
    if (cached) {
      setVideos(cached.videos);
      setTotal(cached.total);
      setLoading(false);
      return;
    }
    (async () => {
      const from = (page - 1) * perPage;
      const to = from + perPage - 1;
      let query = supabase
        .from('cinema_videos')
        .select('*', { count: 'exact' })
        .eq('is_published', true)
        .order('display_order', { ascending: true })
        .range(from, to);
      if (category) query = query.eq('category', category);
      const { data, error, count } = await query;
      if (!error && data) {
        setVideos(data as CinemaVideo[]);
        setTotal(count ?? 0);
        setCached(cacheKey, { videos: data as CinemaVideo[], total: count ?? 0 });
      }
      setLoading(false);
    })();
  }, [page, perPage, category]);

  return { videos, total, loading };
}

export function useGames() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cacheKey = 'games';
    const cached = getCached<Game[]>(cacheKey);
    if (cached) {
      setGames(cached);
      setLoading(false);
      return;
    }
    (async () => {
      const { data, error } = await supabase
        .from('games')
        .select('*')
        .order('display_order', { ascending: true });
      if (!error && data) {
        setGames(data as Game[]);
        setCached(cacheKey, data as Game[]);
      }
      setLoading(false);
    })();
  }, []);

  return { games, loading };
}
