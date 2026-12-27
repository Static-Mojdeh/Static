import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clapperboard, Play, Search, X } from 'lucide-react';
import { useCinemaVideos } from '@/lib/hooks';
import type { CinemaVideo } from '@/lib/supabase';
import { createPlayer, sourceForVideo } from '@/lib/player';

const LEVEL_TABS = [
  'All', 'Pre-A1',
  'A1 Easy', 'A1 Core', 'A2 Easy', 'A2 Core', 'B1 Easy', 'B1 Core',
  'B2 Easy', 'B2 Core', 'C1 Easy', 'C1 Core', 'C2 Easy', 'C2 Core',
] as const;
const GENRES = ['Adventure', 'Comedy', 'Mystery', 'Friendship', 'Fantasy', 'Drama'];

function levelOf(level: string | null): string {
  const raw = (level || '').trim().toUpperCase();
  if (/^PRE[ -]?A1(?:\b|$)/.test(raw)) return 'Pre-A1';
  const base = raw.match(/^[ABC][12]\b/)?.[0];
  return base ? `${base} ${raw.includes('EASY') ? 'Easy' : 'Core'}` : '';
}

function genresOf(video: CinemaVideo): string[] {
  const tags = (video.tags || []).map((tag) => tag.trim().toLowerCase());
  const category = (video.category || '').trim().toLowerCase();
  return GENRES.filter((genre) => tags.includes(genre.toLowerCase()) || category === genre.toLowerCase());
}

// Metadata stays in existing video tags; old standalone titles require no migration.
// Example: series: Bunny Village, episode: 2, season: 1, duration: 3:50.
function tagValue(video: CinemaVideo, key: string): string {
  const match = (video.tags || []).find((tag) => tag.trim().toLowerCase().startsWith(`${key}:`));
  return match?.slice(match.indexOf(':') + 1).trim() || '';
}

function episodeInfo(video: CinemaVideo) {
  const fromTitle = video.title.match(/^(.+?)\s*[—–:|-]\s*(?:S(\d+)\s*E(\d+)|(?:Episode|Ep\.?)[\s#]*(\d+))\s*[:—–-]?\s*(.*)$/i);
  const series = tagValue(video, 'series') || fromTitle?.[1]?.trim() || '';
  const seasonNumber = Number(tagValue(video, 'season') || fromTitle?.[2] || 0);
  const episodeNumber = Number(tagValue(video, 'episode') || fromTitle?.[3] || fromTitle?.[4] || 0);
  return {
    video, series,
    season: Number.isInteger(seasonNumber) && seasonNumber > 0 ? seasonNumber : 1,
    number: Number.isInteger(episodeNumber) && episodeNumber > 0 ? episodeNumber : null,
    title: fromTitle?.[5]?.trim() || video.title,
  };
}

type Episode = ReturnType<typeof episodeInfo>;
type CinemaEntry = { id: string; title: string; level: string; genres: string[]; cover: CinemaVideo; episodes: Episode[]; isSeries: boolean };

function entriesFrom(videos: CinemaVideo[]): CinemaEntry[] {
  const grouped = new Map<string, CinemaEntry>();
  for (const video of videos.filter((v) => v.is_published)) {
    const episode = episodeInfo(video);
    const level = levelOf(video.cefr_level);
    const id = episode.series ? `series:${level}:${episode.series.toLowerCase()}` : `video:${video.id}`;
    const existing = grouped.get(id);
    if (existing) {
      existing.episodes.push(episode);
      existing.genres = GENRES.filter((g) => existing.genres.includes(g) || genresOf(video).includes(g));
      if (!existing.cover.thumbnail_url && video.thumbnail_url) existing.cover = video;
    } else {
      grouped.set(id, { id, title: episode.series || video.title, level, genres: genresOf(video), cover: video, episodes: [episode], isSeries: Boolean(episode.series) });
    }
  }
  for (const entry of grouped.values()) {
    entry.episodes.sort((a, b) => a.season - b.season || (a.number ?? Number.MAX_SAFE_INTEGER) - (b.number ?? Number.MAX_SAFE_INTEGER) || a.video.display_order - b.video.display_order || a.title.localeCompare(b.title));
  }
  return [...grouped.values()].sort((a, b) => a.cover.display_order - b.cover.display_order || a.title.localeCompare(b.title));
}

// Both supported providers play in the same Cinema theater. Signed Mux
// videos enforce access through a server endpoint before the player loads.
function canPlay(video: CinemaVideo) { return sourceForVideo(video).kind !== 'none'; }
function durationOf(video: CinemaVideo) {
  const value = tagValue(video, 'duration');
  if (/^\d{1,3}:[0-5]\d$/.test(value)) return value;
  if (/^\d{1,2}:[0-5]\d:[0-5]\d$/.test(value)) return value;
  return '';
}

const pill = 'whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5eead4]';
const activePill = 'bg-[#f6d788] text-[#0b1120]';
const idlePill = 'border border-[#35435f] bg-[#111a2e] text-[#cbd5e1] hover:border-[#5eead4] hover:text-white';
const watchButton = 'inline-flex items-center justify-center gap-3 rounded-lg bg-[#f6d788] px-6 py-3 text-sm font-bold text-[#0b1120] shadow-lg transition hover:bg-[#ffe6a3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5eead4]';

export default function CinemaPage() {
  const { videos, loading } = useCinemaVideos(1, 1000);
  const [levelTab, setLevelTab] = useState<string>('All');
  const [genreFilter, setGenreFilter] = useState('All genres');
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState<CinemaEntry | null>(null);
  const [playing, setPlaying] = useState<CinemaVideo | null>(null);
  const entries = useMemo(() => entriesFrom(videos), [videos]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => (levelTab === 'All' || entry.level === levelTab)
      && (genreFilter === 'All genres' || entry.genres.includes(genreFilter))
      && (!q || entry.title.toLowerCase().includes(q) || entry.episodes.some(({ title, video }) => title.toLowerCase().includes(q) || video.title.toLowerCase().includes(q))));
  }, [entries, levelTab, genreFilter, query]);
  const featured = visible.find((entry) => entry.episodes.some(({ video }) => canPlay(video)));
  const featuredEpisode = featured?.episodes.find(({ video }) => canPlay(video));
  const rows = useMemo(() => {
    const selected = genreFilter === 'All genres' ? GENRES : [genreFilter];
    const result = selected.map((genre) => ({ genre, items: visible.filter((entry) => entry.genres.includes(genre)) })).filter((row) => row.items.length);
    const rest = visible.filter((entry) => !entry.genres.length);
    if (rest.length) result.push({ genre: 'More to explore', items: rest });
    return result;
  }, [visible, genreFilter]);

  return (
    <div className="min-h-[82vh] bg-[#0b1120] pb-24 text-[#e6ebf5]">
      <section className="relative overflow-hidden" aria-labelledby="cinema-heading">
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#16213a] via-[#101828] to-[#0b1120]" />
        <div aria-hidden="true" className="absolute inset-0 opacity-60" style={{ background: 'radial-gradient(60% 75% at 80% 20%, rgba(94,234,212,0.12), transparent 65%), radial-gradient(50% 80% at 15% 30%, rgba(246,215,136,0.1), transparent 60%)' }} />
        <div className="relative mx-auto max-w-7xl px-5 pt-7 lg:px-8 lg:pt-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <h1 id="cinema-heading" className="flex items-center gap-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"><Clapperboard size={28} className="text-[#f6d788]" aria-hidden="true" />Cinema</h1>
            <div className="flex flex-wrap items-center gap-3">
              <label className="relative flex-1 sm:flex-none">
                <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8]" />
                <input aria-label="Search movies and series" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search titles" className="w-full min-w-[11rem] rounded-full border border-[#35435f] bg-[#111a2e] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-[#94a3b8] focus:border-[#5eead4] focus:outline-none sm:w-52" />
              </label>
              <label className="shrink-0">
                <span className="sr-only">Genre</span>
                <select value={genreFilter} onChange={(e) => setGenreFilter(e.target.value)} className="rounded-full border border-[#35435f] bg-[#111a2e] px-3 py-2.5 text-sm text-[#e6ebf5] focus:border-[#5eead4] focus:outline-none">
                  <option>All genres</option>
                  {GENRES.map((genre) => <option key={genre}>{genre}</option>)}
                </select>
              </label>
            </div>
          </div>
          <div className="mt-6 flex gap-2 overflow-x-auto pb-4 [scrollbar-width:thin]" aria-label="Filter by English level">
            {LEVEL_TABS.map((tab) => (
              <button key={tab} type="button" onClick={() => setLevelTab(tab)} aria-pressed={levelTab === tab} className={`${pill} ${levelTab === tab ? activePill : idlePill}`}>
                {tab}
              </button>
            ))}
          </div>
          {featured && featuredEpisode && (
            <div className="relative mt-2 min-h-[330px] overflow-hidden rounded-2xl border border-[#24304d] bg-[#16213a] sm:min-h-[420px]">
              {featured.cover.thumbnail_url && <img src={featured.cover.thumbnail_url} alt="" className="absolute inset-0 h-full w-full object-cover object-center" />}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0b1120] via-[#0b1120]/75 to-[#0b1120]/10" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1120]/90 via-transparent to-transparent" />
              <div className="relative flex min-h-[330px] max-w-2xl flex-col justify-end p-6 sm:min-h-[420px] sm:p-10 lg:p-12">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f6d788]">Featured</p>
                <h2 className="mt-4 text-4xl font-bold leading-tight text-white sm:text-6xl">{featured.title}</h2>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-bold text-[#e6ebf5]">
                  {featured.level && <span className="rounded-full border border-[#536782] bg-[#111a2e]/80 px-3 py-1 text-[#a7f3d0]">{featured.level}</span>}
                  {featured.genres.length > 0 && <span>{featured.genres.join(' · ')}</span>}
                </div>
                {!featured.isSeries && featured.cover.description && <p className="mt-4 line-clamp-3 max-w-lg leading-7 text-[#e6ebf5]">{featured.cover.description}</p>}
                <div className="mt-6 flex flex-wrap gap-3">
                  <button onClick={() => setPlaying(featuredEpisode.video)} className={watchButton}><Play size={17} fill="currentColor" /> Watch now</button>
                  <button onClick={() => setDetail(featured)} className="rounded-lg border border-white/30 bg-[#0b1120]/75 px-6 py-3 text-sm font-bold text-white transition hover:bg-[#16213a] focus-visible:ring-2 focus-visible:ring-[#5eead4]">More information</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {loading ? <p role="status" className="py-12 text-center text-sm text-[#94a3b8]">Loading titles…</p> : entries.length > 0 && visible.length === 0 ? (
          <p role="status" className="py-12 text-center text-sm text-[#94a3b8]">No titles match these filters.</p>
        ) : rows.map(({ genre, items }) => <CardRow key={genre} genre={genre} items={items} onOpen={setDetail} />)}
      </div>
      {detail && <DetailModal entry={detail} onClose={() => setDetail(null)} onPlay={(video) => { setDetail(null); setPlaying(video); }} />}
      {playing && <TheaterModal video={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}

function CardRow({ genre, items, onOpen }: { genre: string; items: CinemaEntry[]; onOpen: (entry: CinemaEntry) => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const scroll = (direction: number) => scroller.current?.scrollBy({ left: direction * 520, behavior: 'smooth' });
  return (
    <section className="py-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">{genre}</h2>
        <div className="hidden gap-2 sm:flex">
          <button onClick={() => scroll(-1)} aria-label={`Scroll ${genre} left`} className="rounded-full border border-[#35435f] p-2 text-[#cbd5e1] hover:text-white focus-visible:ring-2 focus-visible:ring-[#5eead4]"><ChevronLeft size={18} /></button>
          <button onClick={() => scroll(1)} aria-label={`Scroll ${genre} right`} className="rounded-full border border-[#35435f] p-2 text-[#cbd5e1] hover:text-white focus-visible:ring-2 focus-visible:ring-[#5eead4]"><ChevronRight size={18} /></button>
        </div>
      </div>
      <div ref={scroller} className="mt-4 flex snap-x gap-4 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((entry) => <SeriesCard key={entry.id} entry={entry} onOpen={onOpen} />)}
      </div>
    </section>
  );
}

function SeriesCard({ entry, onOpen }: { entry: CinemaEntry; onOpen: (entry: CinemaEntry) => void }) {
  return (
    <button onClick={() => onOpen(entry)} className="group w-64 shrink-0 snap-start rounded-xl text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5eead4] sm:w-72">
      <div className="relative aspect-video overflow-hidden rounded-xl border border-[#35435f] bg-gradient-to-br from-[#16213a] to-[#0f1830] transition duration-300 group-hover:-translate-y-1 group-hover:border-[#5eead4]">
        {entry.cover.thumbnail_url ? <img src={entry.cover.thumbnail_url} alt="" className="h-full w-full object-cover" loading="lazy" /> : <div className="flex h-full items-center justify-center"><Clapperboard className="text-[#94a3b8]" size={30} strokeWidth={1.4} /></div>}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        {entry.level && <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">{entry.level}</span>}
      </div>
      <h3 className="mt-3 truncate text-sm font-bold text-white group-hover:text-[#f6d788]">{entry.title}</h3>
      <p className="text-xs text-[#94a3b8]">{[entry.genres.join(' · '), entry.isSeries ? `${entry.episodes.length} ${entry.episodes.length === 1 ? 'episode' : 'episodes'}` : durationOf(entry.cover)].filter(Boolean).join(' · ')}</p>
    </button>
  );
}

function DetailModal({ entry, onClose, onPlay }: { entry: CinemaEntry; onClose: () => void; onPlay: (video: CinemaVideo) => void }) {
  const playable = entry.episodes.find(({ video }) => canPlay(video));
  const showSeason = entry.episodes.some((episode) => episode.season !== 1);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 p-4 pt-10 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#35435f] bg-[#111a2e] shadow-2xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label={entry.title}>
        <div className="relative aspect-video bg-gradient-to-br from-[#16213a] to-[#0f1830]">
          {entry.cover.thumbnail_url ? <img src={entry.cover.thumbnail_url} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center"><Clapperboard className="text-[#94a3b8]" size={40} strokeWidth={1.4} /></div>}
          <button autoFocus onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-full bg-black/80 p-2 text-white hover:bg-black focus-visible:ring-2 focus-visible:ring-[#5eead4]"><X size={20} /></button>
        </div>
        <div className="p-6 sm:p-8">
          <h2 className="text-3xl font-bold text-white">{entry.title}</h2>
          <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
            {entry.level && <span className="rounded-full border border-[#35435f] px-3 py-1 text-[#5eead4]">{entry.level}</span>}
            {entry.genres.map((genre) => <span key={genre} className="rounded-full border border-[#35435f] px-3 py-1 text-[#cbd5e1]">{genre}</span>)}
            {entry.cover.age_range && <span className="rounded-full border border-[#35435f] px-3 py-1 text-[#cbd5e1]">{entry.cover.age_range}</span>}
          </div>
          {!entry.isSeries && entry.cover.description && <p className="mt-4 leading-7 text-[#cbd5e1]">{entry.cover.description}</p>}
          {entry.isSeries ? (
            <div className="mt-6">
              <h3 className="font-bold text-white">Episodes</h3>
              <div className="mt-3 space-y-2">
                {entry.episodes.map(({ video, title, season, number }, index) => (
                  <div key={video.id} className="flex gap-3 rounded-lg border border-[#24304d] bg-[#0b1120] p-3">
                    {video.thumbnail_url && <img src={video.thumbnail_url} alt="" loading="lazy" className="aspect-video w-24 shrink-0 rounded object-cover sm:w-32" />}
                    <div className="min-w-0 flex-1 self-center">
                      <p className="text-xs text-[#94a3b8]">{showSeason ? `Season ${season} · ` : ''}Episode {number ?? index + 1}{durationOf(video) ? ` · ${durationOf(video)}` : ''}</p>
                      <p className="font-bold text-white">{title}</p>
                      {video.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#cbd5e1]">{video.description}</p>}
                    </div>
                    {canPlay(video) && <button onClick={() => onPlay(video)} aria-label={`Watch ${title}`} className="self-center rounded-full bg-[#f6d788] p-3 text-[#0b1120] hover:bg-[#ffe6a3] focus-visible:ring-2 focus-visible:ring-[#5eead4]"><Play size={17} fill="currentColor" /></button>}
                  </div>
                ))}
              </div>
            </div>
          ) : playable ? <button onClick={() => onPlay(playable.video)} className={`mt-6 ${watchButton}`}><Play size={16} fill="currentColor" /> Watch</button> : null}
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
    const player = createPlayer(sourceForVideo(video), { title: video.title, videoId: video.id, poster: video.thumbnail_url });
    player.mount(host);
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { player.destroy(); window.removeEventListener('keydown', onKey); };
  }, [video, onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" aria-label={`Watching ${video.title}`}>
      <button autoFocus onClick={onClose} aria-label="Close player" className="absolute right-5 top-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-[#5eead4]"><X size={22} /></button>
      <div className="aspect-video w-full max-w-5xl overflow-hidden rounded-2xl bg-black shadow-2xl"><div ref={hostRef} className="h-full w-full" /></div>
    </div>
  );
}
