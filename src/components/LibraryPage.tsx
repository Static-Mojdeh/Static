import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, Search, Library as LibraryIcon } from 'lucide-react';
import { useBooks, useSeries } from '@/lib/hooks';
import type { Book, Series } from '@/lib/supabase';
import BookReader from '@/components/BookReader';

const LEVELS = ['Pre-A1', 'A1 Easy', 'A1 Core', 'A2 Easy', 'A2 Core', 'B1 Easy', 'B1 Core', 'B2 Easy', 'B2 Core', 'C1 Easy', 'C1 Core', 'C2 Easy', 'C2 Core'];
const GENRES = ['Adventure', 'Comedy', 'Mystery', 'Friendship', 'Fantasy', 'Drama', 'Other stories'];
const pill = 'shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6d788]';
const idle = 'border-[#33415d] bg-[#111a2e] text-[#cbd5e1] hover:border-[#f6d788] hover:text-white';
const active = 'border-[#f6d788] bg-[#f6d788] text-[#0b1120]';
const action = 'inline-flex items-center justify-center gap-2 rounded-full bg-[#f6d788] px-5 py-3 text-sm font-bold text-[#0b1120] transition hover:bg-[#ffe6a3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';

type Story = Series & { reading_stage?: 'easy' | 'core' | null };
type Entry = { series: Story; level: string; books: Book[]; genres: string[] };
const levelOf = (s: Story) => !s.reading_stage || s.cefr_level === 'Pre-A1' ? s.cefr_level : `${s.cefr_level} ${s.reading_stage === 'easy' ? 'Easy' : 'Core'}`;

// Genre labels are presentation only. Tags and descriptions already in the catalogue
// take precedence; familiar original series have editorial categories for discoverability.
const editorial: [RegExp, string[]][] = [
  [/my animal friends|dog park|istanbul cats|bunny village|my cat|summer at grandma|new neighbours|new neighbors/i, ['Friendship', 'Comedy']],
  [/not.so.super family|grandma is in charge|class 8b|birthday party/i, ['Comedy']],
  [/bug town|robo|pip.s big adventure|holiday house|the island that moves|the island in the garden/i, ['Adventure']],
  [/the signal|thirteenth student|underground five/i, ['Mystery', 'Adventure']],
  [/lill?y and the blue seed|little door|little house|red book|plush/i, ['Fantasy', 'Adventure']],
];
function genresOf(s: Story, books: Book[]): string[] {
  const tags = books.flatMap(b => b.tags ?? []).map(t => t.toLowerCase());
  const description = (s.description ?? '').toLowerCase();
  const result = GENRES.filter(g => g !== 'Other stories' &&
    (tags.some(t => t === g.toLowerCase() || t === 'genre:' + g.toLowerCase()) ||
      new RegExp('\\b' + g.toLowerCase() + '\\b').test(description)));
  if (result.length) return result;
  return editorial.find(([p]) => p.test(s.title))?.[1] ?? ['Other stories'];
}
const coverOf = (e: Entry) => e.series.cover_url || e.books.find(b => b.cover_url)?.cover_url;

function Cover({ url, title, className = '' }: { url?: string | null; title: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [url]);
  return url && !failed ? <img src={url} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)}
    className={`h-full w-full object-contain ${className}`} /> :
    <div className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#243454] to-[#111a2e] p-5 text-center ${className}`}>
      <BookOpen className="text-[#f6d788]" size={36} strokeWidth={1.4} />
      <span className="line-clamp-2 font-serif text-lg font-bold text-white">{title}</span>
    </div>;
}

function Shelf({ label, entries, onOpen }: { label: string; entries: Entry[]; onOpen: (entry: Entry) => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const measure = () => {
    const el = scroller.current;
    if (el) {
      setCanLeft(el.scrollLeft > 4);
      setCanRight(el.scrollWidth - el.clientWidth - el.scrollLeft > 4);
    }
  };
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    measure();
    return () => resize.disconnect();
  }, [entries.length]);
  const move = (direction: number) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: direction * Math.max(240, el.clientWidth * 0.8), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  if (!entries.length) return null;
  return <section className="mb-9" aria-label={label}>
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="font-serif text-2xl font-bold text-white">{label}</h2>
      <div className="flex gap-2">
        <button type="button" aria-label={'Scroll ' + label + ' left'} disabled={!canLeft} onClick={() => move(-1)} className="rounded-full border border-[#33415d] p-2 text-white hover:bg-[#243454] disabled:pointer-events-none disabled:opacity-25 focus-visible:ring-2 focus-visible:ring-[#f6d788]"><ChevronLeft size={19} /></button>
        <button type="button" aria-label={'Scroll ' + label + ' right'} disabled={!canRight} onClick={() => move(1)} className="rounded-full border border-[#33415d] p-2 text-white hover:bg-[#243454] disabled:pointer-events-none disabled:opacity-25 focus-visible:ring-2 focus-visible:ring-[#f6d788]"><ChevronRight size={19} /></button>
      </div>
    </div>
    <div ref={scroller} onScroll={measure} className="flex snap-x gap-4 overflow-x-auto overscroll-x-contain pb-4 pt-1 [scrollbar-width:thin] [scrollbar-color:#35446a_transparent]">
      {entries.map(e => <button key={e.series.id} type="button" onClick={() => onOpen(e)} aria-label={'Open ' + e.series.title}
        className="group w-[75vw] max-w-[276px] shrink-0 snap-start overflow-hidden rounded-xl border border-[#24304d] bg-[#111a2e] text-left transition hover:border-[#f6d788] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6d788] sm:w-64">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#101827]">
          <Cover url={coverOf(e)} title={e.series.title} className="transition motion-safe:group-hover:scale-[1.025]" />
          <span className="absolute left-2 top-2 rounded-full bg-[#0b1120]/90 px-2.5 py-1 text-xs font-bold text-[#f6d788]">{e.level}</span>
        </div>
        <div className="p-3">
          <h3 className="line-clamp-2 min-h-[2.8rem] text-base font-bold leading-snug text-white">{e.series.title}</h3>
          <p className="mt-1 text-xs font-medium text-[#a8b6ce]">{e.books.length} {e.books.length === 1 ? 'book' : 'books'}</p>
        </div>
      </button>)}
    </div>
  </section>;
}

export default function LibraryPage() {
  const { series, loading: seriesLoading } = useSeries();
  const { books, loading: booksLoading } = useBooks();
  const [level, setLevel] = useState('All');
  const [genre, setGenre] = useState('All');
  const [group, setGroup] = useState<'level' | 'genre'>('level');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Entry | null>(null);
  const [openBook, setOpenBook] = useState<Book | null>(null);
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const scrollBefore = useRef(0);
  const restoreFocus = useRef<HTMLElement | null>(null);
  const loading = seriesLoading || booksLoading;

  const entries = useMemo(() => {
    const bySeries = new Map<string, Book[]>();
    for (const b of books) if (b.series_id && b.is_published) {
      const list = bySeries.get(b.series_id) ?? [];
      list.push(b);
      bySeries.set(b.series_id, list);
    }
    return (series as Story[]).filter(s => s.is_active && bySeries.has(s.id)).map(s => {
      const ordered = [...(bySeries.get(s.id) ?? [])].sort((a,b) =>
        (a.book_number ?? Number.MAX_SAFE_INTEGER) - (b.book_number ?? Number.MAX_SAFE_INTEGER) ||
        a.display_order - b.display_order || a.title.localeCompare(b.title));
      return { series: s, books: ordered, level: levelOf(s), genres: genresOf(s, ordered) };
    }).sort((a,b) => a.series.display_order - b.series.display_order || a.series.title.localeCompare(b.series.title));
  }, [series, books]);

  const visible = entries.filter(e =>
    (level === 'All' || e.level === level) && (genre === 'All' || e.genres.includes(genre)) &&
    (!query.trim() || [e.series.title, e.series.description, ...e.books.map(b => b.title)].join(' ').toLowerCase().includes(query.trim().toLowerCase())));
  const existingLevels = [...LEVELS, ...entries.map(e => e.level).filter(l => !LEVELS.includes(l))].filter((v,i,a) => a.indexOf(v) === i);
  const hero = visible.find(e => coverOf(e)) ?? visible[0];
  const rows = group === 'level'
    ? existingLevels.map(l => ({ name: l, items: visible.filter(e => e.level === l) }))
    : GENRES.map(g => ({ name: g, items: visible.filter(e => e.genres.includes(g)) }));

  const openSeries = (entry: Entry) => {
    restoreFocus.current = document.activeElement as HTMLElement | null;
    scrollBefore.current = window.scrollY;
    setSelected(entry);
  };
  useEffect(() => {
    if (selected) {
      window.scrollTo({ top: 0 });
      detailHeading.current?.focus({ preventScroll: true });
    }
  }, [selected]);
  const closeSeries = () => {
    setSelected(null);
    requestAnimationFrame(() => {
      window.scrollTo({ top: scrollBefore.current });
      restoreFocus.current?.focus({ preventScroll: true });
    });
  };

  return (
    <div className="min-h-screen bg-[#0b1120] pb-16 text-[#e6ebf5]">
      {selected ? <section className="mx-auto max-w-7xl px-5 py-9 lg:px-8">
        <button onClick={closeSeries} className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#33415d] px-4 py-2 font-bold text-[#f6d788] hover:bg-[#172238] focus-visible:ring-2 focus-visible:ring-[#f6d788]"><ArrowLeft size={18} /> Back to Library</button>
        <div className="grid gap-6 rounded-2xl border border-[#24304d] bg-gradient-to-br from-[#18243b] to-[#111a2e] p-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] sm:p-7">
          <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#0b1120]"><Cover url={coverOf(selected)} title={selected.series.title} /></div>
          <div className="self-center">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#f6d788]"><span>{selected.level}</span><span>•</span><span>{selected.books.length} {selected.books.length === 1 ? 'book' : 'books'}</span>{selected.series.age_range && <><span>•</span><span>{selected.series.age_range}</span></>}</div>
            <h1 ref={detailHeading} tabIndex={-1} className="mt-3 text-3xl font-bold text-white focus:outline-none sm:font-serif sm:text-4xl">{selected.series.title}</h1>
            {selected.series.description && <p className="mt-3 max-w-xl leading-relaxed text-[#cbd5e1]">{selected.series.description}</p>}
            <button type="button" className={action + ' mt-5'} onClick={() => setOpenBook(selected.books[0])}><BookOpen size={17} /> Read Book {selected.books[0].book_number ?? 1}</button>
          </div>
        </div>
        <h2 className="mb-5 mt-9 font-serif text-2xl font-bold text-white">Books in this series</h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {selected.books.map((b, i) => <li key={b.id} className="min-w-0">
            <button type="button" onClick={() => setOpenBook(b)} className="flex h-full w-full items-center gap-4 rounded-xl border border-[#24304d] bg-[#111a2e] p-3 text-left transition hover:border-[#f6d788] focus-visible:ring-2 focus-visible:ring-[#f6d788]">
              <div className="aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-lg bg-[#0b1120]"><Cover url={b.cover_url} title={b.title} /></div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-[#f6d788]">Book {b.book_number ?? i+1}</p>
                <h3 className="mt-1 text-base font-bold leading-snug text-white">{b.title}</h3>
                {b.subtitle && <p className="mt-1 text-xs text-[#a8b6ce]">{b.subtitle}</p>}
              </div>
            </button>
          </li>)}
        </ol>
      </section> : <>
        <section className="border-b border-[#24304d] bg-gradient-to-b from-[#18243b] to-[#0b1120]">
          <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 py-8 sm:py-10 lg:grid-cols-[1fr_1fr] lg:px-8 lg:py-12">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#f6d788]"><LibraryIcon size={16} /> The Static Library</p>
              <h1 className="mt-3 font-serif text-4xl font-bold text-white sm:text-5xl">Find your next story.</h1>
              <p className="mt-3 max-w-xl text-base leading-7 text-[#cbd5e1]">Explore original stories, discover new worlds, and read at your own English level.</p>
              {hero && !query && level === 'All' && genre === 'All' && <div className="mt-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#f6d788]">Featured series · {hero.level}</p>
                <h2 className="mt-2 font-serif text-2xl font-bold text-white">{hero.series.title}</h2>
                <button type="button" onClick={() => openSeries(hero)} className={action + ' mt-4'}><BookOpen size={17} /> Explore series</button>
              </div>}
            </div>
            {hero && !query && level === 'All' && genre === 'All' && <button type="button" aria-label={'Explore ' + hero.series.title} onClick={() => openSeries(hero)} className="group mx-auto aspect-[4/3] max-h-72 w-full max-w-md overflow-hidden rounded-2xl border border-[#33415d] bg-[#111a2e] shadow-2xl transition hover:border-[#f6d788] focus-visible:ring-2 focus-visible:ring-[#f6d788]"><Cover url={coverOf(hero)} title={hero.series.title} className="transition motion-safe:group-hover:scale-[1.025]" /></button>}
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 pt-8 lg:px-8" aria-label="Browse the library">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="group" aria-label="Group shelves">
              <button className={pill + ' ' + (group === 'level' ? active : idle)} aria-pressed={group === 'level'} onClick={() => setGroup('level')}>By level</button>
              <button className={pill + ' ' + (group === 'genre' ? active : idle)} aria-pressed={group === 'genre'} onClick={() => setGroup('genre')}>By genre</button>
            </div>
            <label className="flex min-w-[230px] flex-1 items-center gap-3 rounded-full border border-[#33415d] bg-[#111a2e] px-4 py-2.5 focus-within:ring-2 focus-within:ring-[#f6d788] sm:max-w-sm">
              <Search size={19} className="text-[#a8b6ce]" /><input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search books and series" placeholder="Search books and series" className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#a8b6ce]" />
            </label>
          </div>
          <div className="mb-3 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Reading level">
            {['All', ...existingLevels].map(l => <button key={l} aria-pressed={level === l} onClick={() => setLevel(l)} className={pill + ' ' + (level === l ? active : idle)}>{l === 'All' ? 'All levels' : l}</button>)}
          </div>
          <div className="mb-7 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Genres">
            {['All', ...GENRES.filter(g => entries.some(e => e.genres.includes(g)))].map(g => <button key={g} aria-pressed={genre === g} onClick={() => setGenre(g)} className={pill + ' ' + (genre === g ? active : idle)}>{g === 'All' ? 'All genres' : g}</button>)}
          </div>
          {loading ? <p role="status" className="py-8 text-[#cbd5e1]">Opening the library…</p> :
            visible.length === 0 ? <div className="rounded-xl border border-[#33415d] bg-[#111a2e] p-7 text-center"><p className="font-bold text-white">No matching series.</p><button type="button" onClick={() => { setLevel('All'); setGenre('All'); setQuery(''); }} className="mt-3 text-sm font-bold text-[#f6d788]">Clear filters</button></div> :
            <><p className="sr-only" aria-live="polite">{visible.length} series</p>{rows.filter(r => r.items.length > 0).map(r => <Shelf key={r.name} label={r.name} entries={r.items} onOpen={openSeries} />)}</>}
        </section>
      </>}
      {openBook && <BookReader book={openBook} onClose={() => setOpenBook(null)} />}
    </div>
  );
}
