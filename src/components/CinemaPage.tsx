import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useSiteContent, useCinemaVideos } from '@/lib/hooks';
import type { CinemaVideo } from '@/lib/supabase';
import { createPlayer, sourceForVideo } from '@/lib/player';

// Midnight-navy cinema palette — self-contained so the streaming look
// stays inside the Cinema page and the rest of the site keeps its theme.
const CINEMA = {
  bg: '#0b1120',
  panel: '#111a2e',
  panelSoft: '#16213a',
  line: '#24304d',
  text: '#e6ebf5',
  dim: '#94a3b8',
  gold: '#f6d788',
  teal: '#5eead4',
};

const LEVEL_TABS = [
  'All',
  'Pre-A1',
  'A1 Easy', 'A1 Core',
  'A2 Easy', 'A2 Core',
  'B1 Easy', 'B1 Core',
  'B2 Easy', 'B2 Core',
  'C1 Easy', 'C1 Core',
  'C2 Easy', 'C2 Core',
] as const;

const GENRE_ORDER = ['Adventure', 'Comedy', 'Mystery', 'Friendship', 'Fantasy', 'Drama'];

function baseLevel(cefr: string | null | undefined): string {
  if (!cefr) return '';
  return cefr.trim().toUpperCase().split(/[\s-]+/)[0] || '';
}

function matchLevelTab(video: CinemaVideo, tab: string): boolean {
  if (tab === 'All') return true;
  const [tabBase, tabVariant] = tab.split(' ');
  const vBase = baseLevel(video.cefr_level);
  if (vBase !== tabBase) return false;
  if (!tabVariant) return true;
  const raw = (video.cefr_level || '').toUpperCase();
  const isCore = raw.includes('CORE');
  const isEasy = raw.includes('EASY');
  return tabVariant === 'Core' ? isCore || (!isEasy && !isCore) : isEasy;
}

function genresOf(video: CinemaVideo): string[] {
  const found = new Set<string>();
  const fromTags = (video.tags || []).map((t) => t.trim()).filter(Boolean);
  for (const tag of fromTags) {
    const hit = GENRE_ORDER.find((g) => g.toLowerCase() === tag.toLowerCase());
    if (hit) found.add(hit);
  }
  const raw = (video.category || '').trim().toLowerCase();
  const catHit = GENRE_ORDER.find((g) => raw.includes(g.toLowerCase()));
  if (catHit) found.add(catHit);
  return [...found];
}

function genreOf(video: CinemaVideo): string {
  return genresOf(video)[0] || 'Adventure';
}

function totalSeconds(video: CinemaVideo): number | null {
  return null;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function seriesKey(video: CinemaVideo): string {
  return (video.category || 'Series').trim();
}

export default function CinemaPage() {
  const { content } = useSiteContent();
  const { profile } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const { videos, loading } = useCinemaVideos(1, 200);
  const [levelTab, setLevelTab] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState<CinemaVideo | null>(null);
  const [playing, setPlaying] = useState<CinemaVideo | null>(null);

  const visible = useMemo(() => videos
    .filter((v) => v.is_published)
    .filter((v) => matchLevelTab(v, levelTab))
    .filter((v) => !query.trim() || v.title.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => a.display_order - b.display_order || a.title.localeCompare(b.title)),
  [videos, levelTab, query]);

  const hero = visible.find((v) => !!sourceForVideo(v).kind.toString() && sourceForVideo(v).kind !== 'none');

  const genreRows = useMemo(() => {
    const rows: Array<{ genre: string; items: CinemaVideo[] }> = [];
    for (const genre of GENRE_ORDER) {
      const items = visible.filter((v) => genresOf(v).includes(genre));
      if (items.length) rows.push({ genre, items });
    }
    const rest = visible.filter((v) => !genresOf(v).some((g) => GENRE_ORDER.includes(g)));
    if (rest.length) rows.push({ genre: 'More to explore', items: rest });
    return rows;
  }, [visible]);

  const hasAnyPublished = videos.some((v) => v.is_published);

  return (
    <div className="-mt-[72px] min-h-screen bg-[#0b1120] pb-24 text-[#e6ebf5] lg:-mt-[76px]" style={{ background: CINEMA.bg }}>
      {/* immersive dark shell — full-bleed, page content sits on the navy canvas */}
      <div className="relative">
        {/* ===== Hero ===== */}
        <section className="relative overflow-hidden" aria-label="Featured">
          <div className="absolute inset-0 bg-gradient-to-b from-[#16213a] via-[#101828] to-[#0b1120]" />
          <div className="absolute inset-0 opacity-40" style={{ background: 'radial-gradient(60% 80% at 75% 20%, rgba(94,234,212,0.14), transparent 60%), radial-gradient(50% 70% at 15% 30%, rgba(246,215,136,0.10), transparent 55%)' }} />
          <div className="relative mx-auto flex max-w-7xl flex-col justify-end px-5 pb-16 pt-40 sm:pt-48 lg:px-8 lg:pb-24 lg:pt-64">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#24304d] bg-[#111a2e]/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#f6d788]">
                <Clapperboard size={13} /> The Static Cinema
              </p>
              {hero ? (
                <>
                  <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.08] text-white sm:text-5xl lg:text-6xl">{hero.title}</h1>
                  {hero.description && <p className="mt-5 line-clamp-3 max-w-xl leading-8 text-[#94a3b8]">{hero.description}</p>}
                  <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider">
                    {hero.cefr_level && <span className="rounded-full border border-[#24304d] bg-[#111a2e] px-3 py-1 text-[#5eead4]">{hero.cefr_level}</span>}
                    <span className="rounded-full border border-[#24304d] bg-[#111a2e] px-3 py-1 text-[#94a3b8]">{genreOf(hero)}</span>
                  </div>
                  <button
                    onClick={() => setPlaying(hero)}
                    className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#f6d788] px-7 py-3.5 text-sm font-bold text-[#0b1120] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#ffe6a3]"
                  >
                    <Play size={17} fill="currentColor" /> Watch now
                  </button>
                </>
              ) : (
                <>
                  <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.08] text-white sm:text-5xl lg:text-6xl">Something wonderful is coming to the Cinema</h1>
                  <p className="mt-5 max-w-xl leading-8 text-[#94a3b8]">
                    We are preparing a world of stories on the big screen. The projection room is buzzing — first showings will be announced here soon.
                  </p>
                </>
              )}
            </div>
          </div>
        </section>

        {/* ===== Admin-only layout preview with labelled shelves; visitors see the coming-soon hero only ===== */}
        {!hasAnyPublished && isAdmin && (
          <section className="mx-auto max-w-7xl px-5 pt-4 lg:px-8" aria-label="Preview of the cinema layout">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-white/90">Coming to this shelf</h2>
              <span className="rounded-full border border-[#24304d] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#94a3b8]">Preview</span>
            </div>
            <div className="mt-5 flex gap-4 overflow-x-auto pb-4 [scrollbar-width:none]">
              {['Adventure', 'Comedy', 'Mystery'].map((genre, i) => (
                <div key={genre} className="w-64 shrink-0 rounded-2xl border border-dashed border-[#24304d] bg-[#111a2e]/60 p-4">
                  <div className="flex aspect-video items-center justify-center rounded-xl bg-gradient-to-br from-[#16213a] to-[#0f1830]">
                    <Sparkles className={i === 1 ? 'text-[#f6d788]' : 'text-[#5eead4]'} size={28} strokeWidth={1.4} />
                  </div>
                  <p className="mt-3 text-sm font-bold text-white/70">{genre} stories</p>
                  <p className="text-xs text-[#94a3b8]">Shelf reserved — nothing here yet</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ===== Filters + rows ===== */}
        {hasAnyPublished && (
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="flex flex-col gap-4 border-b border-[#24304d] py-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-1 flex-wrap items-center gap-2">
                {LEVEL_TABS.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setLevelTab(tab)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${levelTab === tab ? 'bg-[#f6d788] text-[#0b1120]' : 'border border-[#24304d] text-[#94a3b8] hover:border-[#3b4a6e] hover:text-white'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <label className="relative w-full max-w-xs">
                <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by title"
                  className="w-full rounded-full border border-[#24304d] bg-[#111a2e] py-2 pl-10 pr-4 text-sm text-white placeholder:text-[#64748b] focus:border-[#5eead4] focus:outline-none"
                />
              </label>
            </div>

            {loading ? (
              <p className="py-16 text-center text-[#94a3b8]">Rolling the projectors…</p>
            ) : visible.length === 0 ? (
              <p className="py-16 text-center text-[#94a3b8]">Nothing matches that search yet.</p>
            ) : (
              genreRows.map(({ genre, items }) => (
                <CardRow key={genre} genre={genre} items={items} onOpen={setDetail} />
              ))
            )}
          </div>
        )}
      </div>

      {detail && <DetailModal video={detail} onClose={() => setDetail(null)} onPlay={(v) => { setDetail(null); setPlaying(v); }} />}
      {playing && <TheaterModal video={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}

function CardRow({ genre, items, onOpen }: { genre: string; items: CinemaVideo[]; onOpen: (v: CinemaVideo) => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => scroller.current?.scrollBy({ left: dir * 520, behavior: 'smooth' });

  return (
    <section className="py-8">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold text-white">{genre}</h2>
        <div className="hidden gap-2 sm:flex">
          <button onClick={() => scroll(-1)} aria-label={`Scroll ${genre} left`} className="rounded-full border border-[#24304d] p-2 text-[#94a3b8] transition hover:border-[#3b4a6e] hover:text-white">
            <ChevronLeft size={17} />
          </button>
          <button onClick={() => scroll(1)} aria-label={`Scroll ${genre} right`} className="rounded-full border border-[#24304d] p-2 text-[#94a3b8] transition hover:border-[#3b4a6e] hover:text-white">
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <div ref={scroller} className="mt-5 flex snap-x gap-4 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((v) => (
          <SeriesCard key={v.id} video={v} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}

function SeriesCard({ video, onOpen }: { video: CinemaVideo; onOpen: (v: CinemaVideo) => void }) {
  return (
    <button
      onClick={() => onOpen(video)}
      className="group w-64 shrink-0 snap-start text-left transition focus:outline-none sm:w-72"
    >
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-[#24304d] bg-gradient-to-br from-[#16213a] to-[#0f1830] transition duration-300 group-hover:-translate-y-1 group-hover:border-[#5eead4]/50 group-focus-visible:border-[#5eead4]">
        {video.thumbnail_url ? (
          <img src={video.thumbnail_url} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Clapperboard className="text-[#5eead4]/60" size={30} strokeWidth={1.4} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/90 backdrop-blur">
          {video.cefr_level || 'All levels'}
        </span>
      </div>
      <h3 className="mt-3 truncate text-sm font-bold text-white transition group-hover:text-[#f6d788]">{video.title}</h3>
      <p className="text-xs text-[#94a3b8]">{genresOf(video).join(' · ') || 'Adventure'}</p>
    </button>
  );
}

function DetailModal({ video, onClose, onPlay }: { video: CinemaVideo; onClose: () => void; onPlay: (v: CinemaVideo) => void }) {
  const playable = sourceForVideo(video).kind !== 'none';
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 pt-14 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#24304d] shadow-2xl"
        style={{ background: CINEMA.panel }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={video.title}
      >
        <div className="relative aspect-video bg-gradient-to-br from-[#16213a] to-[#0f1830]">
          {video.thumbnail_url ? (
            <img src={video.thumbnail_url} alt="" className="h-full w-full object-cover opacity-80" />
          ) : (
            <div className="flex h-full items-center justify-center"><Clapperboard className="text-[#5eead4]/60" size={40} strokeWidth={1.4} /></div>
          )}
          <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full bg-black/60 p-2 text-white transition hover:bg-black/80">
            <X size={18} />
          </button>
        </div>
        <div className="p-7">
          <h2 className="font-serif text-2xl font-bold text-white">{video.title}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
            {video.cefr_level && <span className="rounded-full border border-[#24304d] px-3 py-1 text-[#5eead4]">{video.cefr_level}</span>}
            <span className="rounded-full border border-[#24304d] px-3 py-1 text-[#94a3b8]">{genresOf(video).join(' · ') || 'Adventure'}</span>
            {video.age_range && <span className="rounded-full border border-[#24304d] px-3 py-1 text-[#94a3b8]">{video.age_range}</span>}
          </div>
          {video.description && <p className="mt-4 leading-7 text-[#94a3b8]">{video.description}</p>}
          <div className="mt-6 rounded-xl border border-[#24304d] bg-[#0f1830] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">Episodes</p>
            <div className="mt-3 flex items-center justify-between rounded-lg bg-[#111a2e] px-4 py-3">
              <span className="text-sm font-semibold text-white">Episode 1 · {video.title}</span>
              <span className="text-xs text-[#64748b]">—</span>
            </div>
          </div>
          {playable ? (
            <button
              onClick={() => onPlay(video)}
              className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#f6d788] px-7 py-3 text-sm font-bold text-[#0b1120] transition hover:bg-[#ffe6a3]"
            >
              <Play size={16} fill="currentColor" /> Watch
            </button>
          ) : (
            <p className="mt-6 text-sm text-[#64748b]">Playback for this title will be available soon.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function TheaterModal({ video, onClose }: { video: CinemaVideo; onClose: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const player = createPlayer(sourceForVideo(video), { title: video.title });
    player.mount(host);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      player.destroy();
      window.removeEventListener('keydown', onKey);
    };
  }, [video, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" aria-label={`Watching ${video.title}`}>
      <button onClick={onClose} aria-label="Close player" className="absolute right-5 top-5 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20">
        <X size={22} />
      </button>
      <div className="aspect-video w-full max-w-5xl overflow-hidden rounded-2xl bg-black shadow-2xl">
        <div ref={hostRef} className="h-full w-full" />
      </div>
    </div>
  );
}
