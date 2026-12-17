import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation, useParams, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Clapperboard,
  Gamepad2,
  Gift,
  GraduationCap,
  Library,
  Lock,
  Menu,
  Play,
  ScrollText,
  Shield,
  Sparkles,
  TreePine,
  X,
} from 'lucide-react';
import { AuthProvider, useAuth } from '@/lib/auth';
import { useSiteSettings, useSiteContent, useSeries, useBooks, useCinemaVideos, useGames } from '@/lib/hooks';
import { useAccessControl } from '@/lib/reading';
import type { Book, CinemaVideo, Game } from '@/lib/supabase';
import { appearanceCssVariables, appearanceFromSettings } from '@/lib/appearance';
import { contentFromSettings } from '@/lib/content';
import AdminPanel from '@/components/AdminPanel';
import BookReader from '@/components/BookReader';
import StaticGame from '@/components/StaticGame';

const futureSections = [
  { slug: 'animations', label: 'Animations', icon: '✨' },
  { slug: 'main-course', label: 'Main Course', icon: '🎓' },
  { slug: 'the-static', label: 'The Static', icon: '🌟' },
  { slug: 'shop', label: 'Shop', icon: '🛍️' },
  { slug: 'online-teaching', label: 'Online Teaching', icon: '💻' },
  { slug: 'future-projects', label: 'Future Projects', icon: '🚀' },
  { slug: 'maths', label: 'Maths Library', icon: '🔢' },
  { slug: 'science', label: 'Science Library', icon: '🔬' },
];

const levels = [
  { label: 'Pre-A1 & A1', age: 'Ages 4–8', tone: '🌱', text: 'Simple words, short sentences, and beautifully illustrated first adventures.', cefr: 'Pre-A1' },
  { label: 'A2 & B1', age: 'Ages 9–13', tone: '🌿', text: 'Fun stories and daily adventures to grow vocabulary and confidence.', cefr: 'A2' },
  { label: 'B2 & C1', age: 'Ages 14–18', tone: '🌳', text: 'Rich plots, natural phrasing, and stories with more to discover.', cefr: 'B2' },
];

const navItems = [
  { label: 'Home', path: '/' },
  { label: 'Library', path: '/library' },
  { label: 'Cinema', path: '/cinema' },
  { label: 'Game Room', path: '/games' },
  { label: 'About Us', path: '/about' },
];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);
  return null;
}

function Shell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, signOut } = useAuth();
  const { settings: siteSettings } = useSiteSettings();
  const access = useAccessControl(user, profile);
  const appearance = appearanceFromSettings(siteSettings);
  const content = contentFromSettings(siteSettings);

  useEffect(() => {
    const root = document.documentElement;
    for (const [key, value] of Object.entries(appearanceCssVariables(appearance))) root.style.setProperty(key, value);
    root.dataset.motion = appearance.motion;
  }, [appearance]);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  if (location.pathname === '/admin' && profile?.role === 'admin') {
    return <AdminPanel onExit={() => navigate('/')} />;
  }

  if (!access.allowed && access.reason) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-page)] px-5">
        <div className="max-w-md rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-gold)]">
            <Lock className="text-[var(--color-accent-deep)]" size={32} strokeWidth={1.5} />
          </div>
          <h1 className="mt-5 font-serif text-2xl font-bold text-[var(--color-primary-deep)]">Access paused</h1>
          <p className="mt-3 text-[var(--color-muted)]">{access.reason}</p>
          <p className="mt-2 text-sm text-[var(--color-muted)]">Please contact the school to extend your access.</p>
          <button onClick={() => signOut()} className="mt-6 rounded-full border border-[var(--color-accent-deep)] px-5 py-2.5 text-sm font-bold text-[var(--color-accent-deep)] transition hover:bg-[var(--color-accent-deep)] hover:text-white">
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const isActive = (path: string) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen overflow-hidden bg-[var(--color-page)] text-[var(--color-ink)]" style={appearance.wallpaperUrl ? { backgroundImage: `url(${appearance.wallpaperUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' } : undefined}>
      <header className="sticky top-0 z-20 border-b border-[var(--color-border)]/70 bg-[var(--color-page)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <button className="flex items-center gap-3 text-left" onClick={() => navigate('/')} aria-label="Go to home">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-primary)] text-[var(--color-gold)] shadow-sm">
              <TreePine size={23} strokeWidth={1.8} />
            </span>
            <span>
              <span className="block font-serif text-lg font-bold leading-none text-[var(--color-primary-deep)]">The Static</span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--color-accent-deep)]">Online School</span>
            </span>
          </button>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  isActive(item.path) ? 'bg-[var(--color-primary)] text-white' : 'text-[var(--color-muted)] hover:bg-[var(--color-border)] hover:text-[var(--color-primary-deep)]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="group relative">
              <button className="ml-2 flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold text-[var(--color-muted)] transition hover:bg-[var(--color-border)] hover:text-[var(--color-primary-deep)]">
                More <ChevronDown size={15} />
              </button>
              <div className="invisible absolute right-0 top-full w-56 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
                {futureSections.map((s) => (
                  <button
                    key={s.slug}
                    onClick={() => navigate(`/future/${s.slug}`)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[var(--color-muted)] transition hover:bg-[var(--color-border)] hover:text-[var(--color-primary-deep)]"
                  >
                    <span className="text-lg">{s.icon}</span> {s.label}
                  </button>
                ))}
                <div className="my-1 h-px bg-[var(--color-border)]" />
                <button onClick={() => navigate('/terms')} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[var(--color-muted)] transition hover:bg-[var(--color-border)] hover:text-[var(--color-primary-deep)]">
                  <ScrollText size={16} /> Terms of Use
                </button>
                <button onClick={() => navigate('/privacy')} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[var(--color-muted)] transition hover:bg-[var(--color-border)] hover:text-[var(--color-primary-deep)]">
                  <Shield size={16} /> Privacy Policy
                </button>
              </div>
            </div>
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <div className="hidden items-center gap-3 sm:flex">
                <span className="text-sm font-semibold text-[var(--color-muted)]">
                  Hi, {profile?.display_name || 'Reader'}
                </span>
                {profile?.role === 'admin' && (
                  <button onClick={() => navigate('/admin')} className="rounded-full bg-[var(--color-primary)] px-3 py-1 text-xs font-bold text-white transition hover:bg-[var(--color-primary-deep)]">Admin Panel</button>
                )}
                <button onClick={() => signOut()} className="rounded-full border border-[var(--color-accent-deep)] px-4 py-2 text-sm font-bold text-[var(--color-accent-deep)] transition hover:bg-[var(--color-accent-deep)] hover:text-white">
                  Sign out
                </button>
              </div>
            ) : (
              <button onClick={() => navigate('/auth')} className="hidden rounded-full border border-[var(--color-accent-deep)] px-4 py-2 text-sm font-bold text-[var(--color-accent-deep)] transition hover:bg-[var(--color-accent-deep)] hover:text-white sm:block">
                Register / Login
              </button>
            )}
            <button
              className="rounded-full bg-[var(--color-accent)] p-3 text-white shadow-sm transition hover:bg-[var(--color-accent-deep)] lg:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-[var(--color-border)] px-5 py-3 lg:hidden">
            {navItems.map((item) => (
              <button key={item.path} onClick={() => navigate(item.path)} className="block w-full rounded-lg px-3 py-3 text-left font-semibold text-[var(--color-muted)] hover:bg-[var(--color-border)]">
                {item.label}
              </button>
            ))}
            <div className="my-2 h-px bg-[var(--color-border)]" />
            {futureSections.map((s) => (
              <button key={s.slug} onClick={() => navigate(`/future/${s.slug}`)} className="block w-full rounded-lg px-3 py-3 text-left font-semibold text-[var(--color-muted)] hover:bg-[var(--color-border)]">
                {s.icon} {s.label}
              </button>
            ))}
            <div className="my-2 h-px bg-[var(--color-border)]" />
            <button onClick={() => navigate('/terms')} className="block w-full rounded-lg px-3 py-3 text-left font-semibold text-[var(--color-muted)] hover:bg-[var(--color-border)]">Terms of Use</button>
            <button onClick={() => navigate('/privacy')} className="block w-full rounded-lg px-3 py-3 text-left font-semibold text-[var(--color-muted)] hover:bg-[var(--color-border)]">Privacy Policy</button>
            {user ? (
              <button onClick={() => signOut()} className="mt-2 block w-full rounded-lg bg-[var(--color-accent-deep)] px-3 py-3 text-left font-bold text-white">Sign out</button>
            ) : (
              <button onClick={() => navigate('/auth')} className="mt-2 block w-full rounded-lg bg-[var(--color-accent)] px-3 py-3 text-left font-bold text-white">Register / Login</button>
            )}
          </div>
        )}
      </header>

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/cinema" element={<CinemaPage />} />
          <Route path="/games" element={<GameRoomPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/future/:slug" element={<UnderConstructionPage />} />
          <Route path="/admin" element={<AdminRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="border-t border-[var(--color-border)] bg-[var(--color-primary-deep)] px-5 py-10 text-[var(--color-page)] lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-serif text-xl font-bold">{content.footer_title}</p>
            <p className="mt-1 text-sm text-[var(--color-muted)]">{content.footer_tagline}</p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-[var(--color-muted)]">
            <button onClick={() => navigate('/terms')} className="transition hover:text-white">Terms</button>
            <button onClick={() => navigate('/privacy')} className="transition hover:text-white">Privacy</button>
            <button onClick={() => navigate('/about')} className="transition hover:text-white">About</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

function AdminRoute() {
  const { profile } = useAuth();
  if (profile?.role !== 'admin') return <Navigate to="/" replace />;
  return <AdminPanel onExit={() => {}} />;
}

function HomePage() {
  const navigate = useNavigate();
  const { content } = useSiteContent();

  return (
    <>
      <section className="static-home-hero relative z-10 px-5 py-12 sm:py-16 lg:px-8 lg:py-20">
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent-deep)]">
            <Sparkles size={15} /> {content.home_badge}
          </div>
          <h1 className="max-w-2xl font-serif text-5xl font-bold leading-[1.03] text-[var(--color-primary-deep)] sm:text-6xl lg:text-7xl">
            {content.home_heading}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--color-muted)]">
            {content.home_paragraph.replace('Read 100% free for 2 months — no cards, no registration. ', '')}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => navigate('/library')}
              className="group flex items-center justify-center gap-3 rounded-full bg-[var(--color-accent)] px-6 py-4 font-bold text-white shadow-[0_8px_0_var(--color-accent-deep)] transition hover:-translate-y-0.5 hover:bg-[var(--color-accent-deep)]"
            >
              {content.home_cta_primary} <ArrowRight size={19} className="transition group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => navigate('/about')}
              className="rounded-full border border-[var(--color-border)] px-6 py-4 font-bold text-[var(--color-muted)] transition hover:bg-[var(--color-surface)]"
            >
              {content.home_cta_secondary}
            </button>
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-section)] px-5 py-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--color-accent-deep)]">{content.home_levels_label}</p>
              <h2 className="mt-2 font-serif text-4xl font-bold text-[var(--color-primary-deep)]">{content.home_levels_heading}</h2>
            </div>
            <button onClick={() => navigate('/library')} className="flex items-center gap-2 font-bold text-[var(--color-accent-deep)]">
              {content.home_levels_link} <ArrowRight size={17} />
            </button>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {levels.map((level) => (
              <button key={level.label} onClick={() => navigate('/library')} className="level-card text-left">
                <span className="text-4xl">{level.tone}</span>
                <p className="mt-8 text-sm font-bold uppercase tracking-[0.15em] text-[var(--color-accent-deep)]">{level.age}</p>
                <h3 className="mt-2 font-serif text-2xl font-bold text-[var(--color-primary-deep)]">{level.label}</h3>
                <p className="mt-3 leading-7 text-[var(--color-muted)]">{level.text}</p>
                <span className="mt-6 flex h-10 w-10 items-center justify-center rounded-full bg-white/70 text-[var(--color-primary)]">
                  <ArrowRight size={18} />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mx-auto max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--color-accent-deep)]">{content.home_library_label}</p>
            <h2 className="mt-2 font-serif text-4xl font-bold text-[var(--color-primary-deep)]">{content.home_library_heading}</h2>
            <p className="mt-5 text-lg leading-8 text-[var(--color-muted)]">
              {content.home_library_paragraph}
            </p>
            <button
              onClick={() => navigate('/library')}
              className="mt-7 flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-5 py-3 font-bold text-white transition hover:bg-[var(--color-primary-deep)]"
            >
              {content.home_library_cta} <ArrowRight size={17} />
            </button>
          </div>
        
      </section>

      <section className="bg-[var(--color-section)] px-5 py-16 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-4xl">🎁</p>
          <h2 className="mt-4 font-serif text-4xl font-bold text-[var(--color-primary-deep)]">{content.home_treasure_heading}</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-[var(--color-muted)]">
            {content.home_treasure_paragraph}
          </p>
          <div className="mt-10 grid gap-4 text-left sm:grid-cols-3">
            {[content.home_treasure_step1, content.home_treasure_step2, content.home_treasure_step3].map((step, index) => (
              <div key={step} className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)] font-bold text-white">{index + 1}</span>
                <p className="mt-5 font-semibold leading-7 text-[var(--color-muted)]">{step}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 grid gap-4 text-left sm:grid-cols-2">
            <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
              <p className="text-2xl">🎓</p>
              <h3 className="mt-3 font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.home_reward1_title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{content.home_reward1_text}</p>
            </div>
            <div className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
              <p className="text-2xl">🎡</p>
              <h3 className="mt-3 font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.home_reward2_title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{content.home_reward2_text}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-primary)] px-5 py-16 text-center text-[var(--color-page)] lg:px-8">
        <div className="mx-auto max-w-2xl">
          <BookOpen className="mx-auto text-[var(--color-gold)]" size={40} strokeWidth={1.6} />
          <h2 className="mt-5 font-serif text-4xl font-bold">{content.home_mojde_heading}</h2>
          <p className="mt-4 text-lg leading-8 text-[var(--color-muted)]">
            {content.home_mojde_paragraph}
          </p>
          <button
            onClick={() => navigate('/library')}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[var(--color-gold)] px-6 py-3 font-bold text-[var(--color-primary-deep)] transition hover:bg-[var(--color-gold)]"
          >
            {content.home_mojde_cta} <ArrowRight size={17} />
          </button>
        </div>
      </section>
    </>
  );
}

function LibraryPage() {
  const navigate = useNavigate();
  const { content } = useSiteContent();
  const [selectedLevel, setSelectedLevel] = useState<string | undefined>(undefined); const [selectedStage, setSelectedStage] = useState<'easy' | 'core' | undefined>();
  const { series, loading: seriesLoading } = useSeries(selectedLevel);
  const [openSeries, setOpenSeries] = useState<string | null>(null);
  const { books, loading: booksLoading } = useBooks(openSeries ?? undefined);
  const [openBook, setOpenBook] = useState<Book | null>(null); const stageOf = (item: { cefr_level: string }) => item.cefr_level === 'Pre-A1' ? undefined : (item as { reading_stage?: 'easy' | 'core' }).reading_stage; const displayedSeries = selectedStage ? series.filter((item) => stageOf(item) === selectedStage) : series; const chooseLevel = (level?: string) => { setSelectedLevel(level); setSelectedStage(undefined); setOpenSeries(null); setOpenBook(null); };

  // Magical Library: presentation only. Reuse the existing series/books hooks and reader.
  const libraryLandings = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const [landing, setLanding] = useState(0);
  const [levelMap, setLevelMap] = useState(false);
  const activeLibraryLevel = libraryLandings[landing];
  const roomSeries = series.filter((story) => story.cefr_level === activeLibraryLevel);
  const currentLibrarySeries = series.find((story) => story.id === openSeries);
  const stageOfRoomSeries = (story: (typeof series)[number]) => (story as { reading_stage?: string | null }).reading_stage;
  const moveLanding = (by: number) => setLanding((step) => Math.max(0, Math.min(libraryLandings.length - 1, step + by)));
  useEffect(() => {
    if (!openBook) document.getElementById(openSeries ? 'magic-library-booklist' : 'magic-library-room')?.focus({ preventScroll: true });
  }, [openBook, openSeries, landing]);
  const libraryShelf = (name: string, items: typeof series) => (
    <section className="ml-case" key={name} aria-label={name + ' shelf'}>
      {name && <h2 className="ml-plaque">{name}</h2>}
      <div className="ml-ledges">
        {items.map((story, i) => (
          <button type="button" className={'ml-spine ml-spine-' + (i % 5)} key={story.id} title={story.title} onClick={() => { setLevelMap(false); setOpenSeries(story.id); }}>
            <span className="ml-spine-art" aria-hidden="true">{story.cover_url ? <img src={story.cover_url} alt="" loading="lazy" /> : <BookOpen size={38} strokeWidth={1.3} />}</span>
            <span className="ml-spine-lettering">{story.title}</span>
          </button>
        ))}
        {!items.length && <div className="ml-empty">New stories are on their way.</div>}
      </div>
    </section>
  );
  if (!openBook) return (
    <main id="magic-library-room" className="ml-room" tabIndex={-1}
      aria-label={'The Secret Library, ' + activeLibraryLevel}
      onWheel={(event) => {
        if (openSeries || levelMap || event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX) || Math.abs(event.deltaY) < 6) return;
        const room = event.currentTarget;
        const now = performance.now();
        if (now - Number(room.dataset.roomMoved ?? -1000) < 730) return;
        room.dataset.roomMoved = String(now);
        moveLanding(event.deltaY > 0 ? 1 : -1);
      }}
      onTouchStart={(event) => {
        if (event.touches.length !== 1) return;
        event.currentTarget.dataset.touchStartX = String(event.touches[0].clientX);
        event.currentTarget.dataset.touchStartY = String(event.touches[0].clientY);
      }}
      onTouchEnd={(event) => {
        const room = event.currentTarget;
        if (openSeries || levelMap || !event.changedTouches[0] || !room.dataset.touchStartY) return;
        const dy = Number(room.dataset.touchStartY) - event.changedTouches[0].clientY;
        const dx = Number(room.dataset.touchStartX) - event.changedTouches[0].clientX;
        delete room.dataset.touchStartY;
        if (Math.abs(dy) > 55 && Math.abs(dy) > Math.abs(dx)) moveLanding(dy > 0 ? 1 : -1);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') { if (openSeries) setOpenSeries(null); else setLevelMap(false); return; }
        if (openSeries || levelMap) return;
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === 'PageUp') {
          event.preventDefault(); moveLanding(event.key === 'ArrowUp' || event.key === 'PageDown' ? 1 : -1);
        }
      }}>
      <style>{String.raw`
        body:has(.ml-room){overflow:hidden}
        .ml-room{position:fixed;inset:0;z-index:70;overflow:hidden;isolation:isolate;color:#fcf0c9;background:#1d1822;font-family:Georgia,'Times New Roman',serif;touch-action:pan-x pinch-zoom;outline:none}
        .ml-room button{font:inherit;cursor:pointer}.ml-room button:focus-visible{outline:3px solid #f8d982;outline-offset:5px}.ml-room button:disabled{cursor:default;opacity:.4}
        .ml-hall{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(180px,31%);align-items:center;padding:clamp(12px,4vh,48px) clamp(16px,5vw,90px) max(58px,8vh);background:radial-gradient(ellipse at 70% 12%,#657aaa75,transparent 43%),radial-gradient(ellipse at 16% 65%,#d3843763,transparent 55%),linear-gradient(112deg,#252039,#2d1812 57%,#102039);animation:ml-arrive .38s ease-out both}
        @keyframes ml-arrive{from{opacity:.48;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        .ml-windows{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
        .ml-landing{position:relative;max-height:calc(100dvh - 90px);overflow:auto;scrollbar-color:#ac7d44 #322117;z-index:1;width:100%;padding:12px clamp(8px,2.5vw,32px) 20px;text-align:center;touch-action:pan-y pinch-zoom}
        .ml-level,.ml-plaque,.ml-pill{color:#291a14;background:linear-gradient(170deg,#f9df9f,#be883e);border:1px solid #e5bd73;box-shadow:0 2px 0 #5a3119,inset 0 0 0 2px #41251466;text-shadow:0 1px #ffe7b7;border-radius:9px}
        .ml-level{display:table;margin:0 auto 10px;padding:5px 25px;font-size:clamp(24px,3.7vw,46px);font-weight:bold;line-height:1.1}
        .ml-case{position:relative;margin:0 auto 10px;padding:15px clamp(8px,2vw,24px) 14px;max-width:900px;border:5px solid #926039;border-top-color:#aa7647;border-bottom:12px solid #80502b;border-radius:21px 21px 5px 5px;background:radial-gradient(ellipse at 50% 3%,#ae6f2d80,transparent 72%),repeating-linear-gradient(92deg,#371e17,#3b2117 7px,#3b2319 12px);box-shadow:0 9px 21px #0007,inset 0 0 19px #110a0a}
        .ml-plaque{display:table;margin:-6px auto 9px;padding:2px 14px;font-weight:bold;font-size:14px}
        .ml-ledges{display:flex;align-items:stretch;gap:clamp(7px,1vw,13px);overflow:auto;min-height:76px;padding:7px 8px 10px;text-align:center;scrollbar-color:#997344 #3e2118;overscroll-behavior-x:contain}
        .ml-spine{flex:0 0 clamp(105px,13vw,167px);min-width:0;min-height:clamp(128px,22vh,207px);display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch;border:1px solid #e2b6787a;border-radius:11px 13px 10px 8px;overflow:hidden;color:#ffedc2;padding:8px 6px 7px;box-shadow:inset 5px 0 8px #ffffff21,inset -6px 0 9px #0006,3px 6px 9px #0009;background:linear-gradient(90deg,#0a2a32,#226573 30%,#133842);transition:transform .16s,filter .16s}
        .ml-spine:hover{transform:translateY(-4px);filter:brightness(1.18)}.ml-spine-1{background:linear-gradient(90deg,#391829,#884359 32%,#46203b)}.ml-spine-2{background:linear-gradient(90deg,#39251c,#a77236 32%,#574125)}.ml-spine-3{background:linear-gradient(90deg,#18213b,#3a4d84 32%,#252c51)}.ml-spine-4{background:linear-gradient(90deg,#20362d,#4a7052 32%,#2a4836)}
        .ml-spine-art{display:grid;place-items:center;width:100%;height:clamp(67px,12vh,112px);overflow:hidden;border-top:2px solid #e2bb6b;border-bottom:2px solid #e2bb6b;background:#1b1b29;box-shadow:inset 0 0 12px #0008}
        .ml-spine-art img{width:100%;height:100%;object-fit:cover;object-position:50% 62%;display:block}
        .ml-spine-lettering{display:grid;place-content:center;flex:1;padding:6px 1px 2px;text-wrap:balance;font-size:clamp(13px,1.3vw,18px);font-weight:bold;line-height:1.15;overflow-wrap:anywhere;text-shadow:0 2px #1a1120}
        .ml-empty{align-self:center;width:100%;color:#eed4a1;font-size:14px;font-style:italic}
        .ml-stairs{position:relative;min-width:0;align-self:stretch;display:grid;place-items:center;height:100%;max-height:calc(100dvh - 72px)}
        .ml-stairs svg{width:100%;height:100%;max-height:680px;overflow:visible;filter:drop-shadow(0 14px 16px #100815b0)}
        .ml-peek{position:absolute;top:4%;left:45%;display:grid;place-items:center;gap:6px;text-align:center;transform:rotate(-5deg)}
        .ml-peek img{width:45px;height:48px;object-fit:cover;object-position:50% 60%;border:1px solid #cfa562;border-radius:4px;opacity:.75}
        .ml-peek span{padding:3px 9px;font-size:13px;background:#c9964c;color:#2e1c1b;border-radius:4px;font-weight:bold}
        .ml-climb{position:absolute;bottom:7%;right:0;padding:9px 13px;font-weight:bold;white-space:nowrap}
        .ml-controls{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));left:0;right:0;z-index:3;display:flex;justify-content:center;gap:8px;pointer-events:none}.ml-controls button{pointer-events:auto;min-width:44px;min-height:40px;padding:4px 10px}
        .ml-overlay{position:absolute;inset:0;z-index:5;display:grid;place-items:center;padding:20px;background:#100b19bd;touch-action:pan-y pinch-zoom}
        .ml-panel{outline:none;width:min(640px,100%);max-height:82dvh;overflow:auto;background:linear-gradient(155deg,#382423,#1a1726);padding:clamp(14px,3vw,29px);border:2px solid #bd9257;border-radius:17px;box-shadow:0 20px 65px #0009}
        .ml-panel h2{margin:0 0 9px;font-size:clamp(20px,3vw,32px)}.ml-panel p{margin:4px 0 14px;font-size:14px;color:#efdfbd}.ml-close{float:right;margin:0 0 8px 12px;padding:5px 10px}.ml-poster{width:128px;max-width:38%;object-fit:cover;aspect-ratio:4/3;float:left;margin:0 14px 10px 0;border:1px solid #c9995a;border-radius:5px}
        .ml-booklist{clear:both;list-style:none;margin:6px 0 0;padding:0;display:grid;gap:7px}.ml-booklist button{width:100%;text-align:left;padding:9px 11px;border:1px solid #af895e77;border-radius:6px;background:#4a3027;color:#fff0c8}.ml-booklist button:hover{background:#664432}.ml-mapgrid{display:flex;flex-wrap:wrap;gap:9px;clear:both}.ml-mapgrid button{padding:8px 12px}.ml-mapgrid button[aria-current=true]{box-shadow:0 0 0 2px #fff5ca}
        @media(max-width:720px){.ml-hall{grid-template-columns:minmax(0,1fr) 22%;padding:8px 10px 65px}.ml-landing{padding:5px 1px 8px}.ml-stairs svg{width:160%;position:absolute;right:-37%;opacity:.69}.ml-peek{top:5%;left:15%}.ml-peek img{width:32px;height:36px}.ml-climb{right:0;bottom:1%;font-size:11px;padding:5px}.ml-spine{flex-basis:100px}.ml-level{padding:3px 14px}.ml-case{padding:7px 3px 5px}.ml-controls{padding:0 8px}.ml-controls button{font-size:13px}}
        @media(prefers-reduced-motion:reduce){.ml-room *{animation:none!important;transition:none!important}}
      `}</style>
      <div className="ml-hall" key={activeLibraryLevel}>
        <svg className="ml-windows" aria-hidden="true" viewBox="0 0 1100 650" preserveAspectRatio="xMidYMid slice">
          <defs><radialGradient id="ml-blue"><stop stopColor="#b9c9ed"/><stop offset="1" stopColor="#2a3d78"/></radialGradient><linearGradient id="ml-oak"><stop stopColor="#8a542e"/><stop offset="1" stopColor="#3d201b"/></linearGradient><pattern id="ml-stone" width="65" height="28" patternUnits="userSpaceOnUse"><path d="M0 14H65M0 0H65M33 0V14M11 14V28" stroke="#e1af79" strokeOpacity=".10" fill="none"/></pattern></defs>
          <rect width="1100" height="650" fill="url(#ml-stone)"/>
          {[0,1,2].map((n) => <g transform={'translate('+(n*175-13)+' -22)'} key={n}><path d="M8 340V144Q8 57 80 20Q153 57 153 144V340Z" fill="url(#ml-blue)" opacity=".65" stroke="#39253b" strokeWidth="13"/><path d="M80 30V340M10 158H149M10 235H149M26 106Q80 66 135 108" fill="none" stroke="#583f56" strokeWidth="6"/><path d="M9 346V144Q9 54 80 20Q152 54 152 144V346" fill="none" stroke="#957143" strokeWidth="5"/></g>)}
          <path d="M0 598Q550 519 1100 592V650H0Z" fill="url(#ml-oak)" opacity=".55"/><path d="M0 625H1100M0 646H1100M220 571L120 650M540 553L520 650M860 569L1000 650" stroke="#c18d5266" strokeWidth="2"/>
        </svg>
        <div className="ml-landing">
          <h1 className="ml-level" aria-live="polite">{activeLibraryLevel}</h1>
          {seriesLoading ? <div className="ml-case" role="status">Opening the shelves…</div> : landing === 0 ? libraryShelf('', roomSeries) : <>{libraryShelf('Easy', roomSeries.filter((s) => stageOfRoomSeries(s) === 'easy'))}{libraryShelf('Core', roomSeries.filter((s) => stageOfRoomSeries(s) === 'core'))}{roomSeries.some((s) => !stageOfRoomSeries(s)) && libraryShelf('More stories', roomSeries.filter((s) => !stageOfRoomSeries(s)))}</>}
        </div>
        <aside className="ml-stairs" aria-label="Spiral staircase">
          <svg aria-hidden="true" viewBox="0 0 320 620" preserveAspectRatio="xMidYMid meet">
            <defs><linearGradient id="ml-brass" x1="0" x2="1"><stop stopColor="#4c2b25"/><stop offset=".29" stopColor="#ab6838"/><stop offset=".53" stopColor="#e2ac65"/><stop offset="1" stopColor="#4c2a29"/></linearGradient><linearGradient id="ml-shaft"><stop stopColor="#171c31"/><stop offset="1" stopColor="#594552"/></linearGradient></defs>
            <path d="M143 57H182V565H143Z" fill="url(#ml-shaft)" stroke="#877079" strokeWidth="3"/>
            <path d="M285 516C282 437 70 448 57 389S228 320 240 268S85 215 88 172S242 126 229 75" fill="none" stroke="#301e24" strokeWidth="68"/>
            <path d="M285 516C282 437 70 448 57 389S228 320 240 268S85 215 88 172S242 126 229 75" fill="none" stroke="url(#ml-brass)" strokeWidth="59"/>
            <path d="M285 516C282 437 70 448 57 389S228 320 240 268S85 215 88 172S242 126 229 75" fill="none" stroke="#133e4b" strokeWidth="37"/>
            <path d="M285 516C282 437 70 448 57 389S228 320 240 268S85 215 88 172S242 126 229 75" fill="none" stroke="#c98b58" strokeOpacity=".75" strokeWidth="55" strokeDasharray="2 11"/>
            <path d="M300 506C327 420 91 418 83 373S254 303 263 250S103 204 110 158S265 118 253 69" fill="none" stroke="#492721" strokeWidth="9"/>
            <path d="M300 499C322 418 92 411 84 370S254 301 263 247S103 201 110 156S265 115 253 67" fill="none" stroke="#e4ad64" strokeWidth="3"/>
            <path d="M229 65V45H266V65" fill="none" stroke="#c99658" strokeWidth="8"/>
          </svg>
          {landing < libraryLandings.length - 1 && <><div className="ml-peek" aria-hidden="true"><span>{libraryLandings[landing + 1]}</span>{series.find((story) => story.cefr_level === libraryLandings[landing + 1] && story.cover_url)?.cover_url && <img src={series.find((story) => story.cefr_level === libraryLandings[landing + 1] && story.cover_url)?.cover_url ?? undefined} alt="" />}</div><button type="button" className="ml-pill ml-climb" onClick={() => moveLanding(1)}>Peek upstairs ↑</button></>}
        </aside>
      </div>
      <nav className="ml-controls" aria-label="Library navigation" aria-hidden={!!openSeries || levelMap}>
        <button type="button" className="ml-pill" onClick={() => navigate('/')} aria-label="Back to the school">⌂</button>
        <button type="button" className="ml-pill" disabled={landing === 0} onClick={() => moveLanding(-1)} aria-label="Previous landing">↓</button>
        <button type="button" className="ml-pill" onClick={() => setLevelMap(true)} aria-label="Choose a reading level">Levels</button>
        <button type="button" className="ml-pill" disabled={landing === libraryLandings.length - 1} onClick={() => moveLanding(1)} aria-label="Next landing">↑</button>
      </nav>
      {levelMap && <div className="ml-overlay" onClick={(event) => { if (event.currentTarget === event.target) setLevelMap(false); }}><section className="ml-panel" role="dialog" aria-label="Choose a reading level"><button type="button" autoFocus className="ml-pill ml-close" onClick={() => setLevelMap(false)} aria-label="Close levels">×</button><h2>Choose a landing</h2><div className="ml-mapgrid">{libraryLandings.map((level, i) => <button type="button" className="ml-pill" aria-current={i === landing} key={level} onClick={() => { setLevelMap(false); setLanding(i); }}>{level}</button>)}</div></section></div>}
      {openSeries && <div className="ml-overlay" onClick={(event) => { if (event.currentTarget === event.target) setOpenSeries(null); }}><section className="ml-panel" id="magic-library-booklist" tabIndex={-1} role="dialog" aria-label={currentLibrarySeries?.title ?? 'Series books'}><button type="button" className="ml-pill ml-close" onClick={() => setOpenSeries(null)} aria-label="Back to shelves">×</button>{currentLibrarySeries?.cover_url && <img className="ml-poster" src={currentLibrarySeries.cover_url} alt="" />}<h2>{currentLibrarySeries?.title}</h2><p>{currentLibrarySeries?.description}</p>{booksLoading ? <p role="status">Opening the books…</p> : books.length ? <ol className="ml-booklist">{books.map((book, i) => <li key={book.id}><button type="button" onClick={() => setOpenBook(book)}>{(i + 1) + '. ' + book.title}</button></li>)}</ol> : <p>Books are on their way.</p>}</section></div>}
    </main>
  );

  return (
    <section className="static-library-page mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-12">
      <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-section)] px-4 py-2 text-sm font-bold text-[var(--color-primary)]">
            <Library size={16} /> The Secret Library
          </div>
          <h1 className="mt-6 font-serif text-5xl font-bold leading-tight text-[var(--color-primary-deep)]">{content.library_heading}</h1>
          <p className="mt-5 text-lg leading-8 text-[var(--color-muted)]">{content.library_paragraph}</p>
        </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <button
          onClick={() => chooseLevel()}
          className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${!selectedLevel ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)] text-[var(--color-muted)] hover:bg-[var(--color-surface)]'}`}
        >
          All levels
        </button>
        {['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1'].map((cefr) => ({ cefr, label: cefr, tone: '' })).map((level) => (
          <button
            key={level.label}
            aria-pressed={selectedLevel === level.cefr} onClick={() => chooseLevel(level.cefr)}
            className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${selectedLevel === level.cefr ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)] text-[var(--color-muted)] hover:bg-[var(--color-surface)]'}`}
          >
            {level.tone} {level.label}
          </button>
        ))}
      </div>

      {selectedLevel && selectedLevel !== 'Pre-A1' && <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Reading stage"><span className="mr-1 text-sm font-bold">{selectedLevel} reading stage:</span>{([['All books', undefined], ['Easy', 'easy'], ['Core', 'core']] as const).map(([label, stage]) => <button key={label} type="button" aria-pressed={selectedStage === stage} className={selectedStage === stage ? 'rounded-full bg-[#174454] px-4 py-2 text-sm font-bold text-white' : 'rounded-full border border-[#9bb9c9] bg-white px-4 py-2 text-sm font-bold text-[#174454]'} onClick={() => { setSelectedStage(stage); setOpenSeries(null); setOpenBook(null); }}>{label}</button>)}</div>} {openBook ? (
        <BookReader book={openBook} onClose={() => setOpenBook(null)} />
      ) : openSeries ? (
        <div className="mt-10">
          <button onClick={() => setOpenSeries(null)} className="mb-6 flex items-center gap-2 font-bold text-[var(--color-accent-deep)]">
            <ArrowRight size={17} className="rotate-180" /> Back to shelves
          </button>
          <h2 className="font-serif text-3xl font-bold text-[var(--color-primary-deep)]">{series.find((s) => s.id === openSeries)?.title}</h2>
          <p className="mt-2 text-[var(--color-muted)]">{series.find((s) => s.id === openSeries)?.description}</p>
          {booksLoading ? (
            <p className="mt-8 text-[var(--color-muted)]">Loading books...</p>
          ) : books.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center">
              <BookOpen className="mx-auto text-[var(--color-accent-deep)]" size={36} strokeWidth={1.5} />
              <p className="mt-4 font-serif text-xl font-bold text-[var(--color-primary-deep)]">Books are on their way!</p>
              <p className="mt-2 text-[var(--color-muted)]">This series is being prepared. New stories will appear here soon.</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {books.map((book) => (
                <button key={book.id} onClick={() => setOpenBook(book)} className="library-shelf text-left">
                  <div className="relative h-44 overflow-hidden rounded-2xl bg-[var(--color-section)]">
                    {book.cover_url ? (
                      <img src={book.cover_url} alt={book.title} className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <BookOpen className="text-[var(--color-accent-deep)]" size={32} strokeWidth={1.5} />
                      </div>
                    )}
                    {book.treasure_active && (
                      <span className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-[var(--color-accent)] px-2 py-1 text-[10px] font-bold text-white shadow-sm">
                        <Gift size={11} /> Treasure
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-bold text-[var(--color-primary-deep)]">{book.title}</h3>
                  {book.subtitle && <p className="mt-1 text-sm text-[var(--color-muted)]">{book.subtitle}</p>}
                  <span className="mt-4 inline-flex items-center gap-2 font-bold text-[var(--color-accent-deep)]">Open book <ArrowRight size={15} /></span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-10">
          {seriesLoading ? (
            <p className="text-[var(--color-muted)]">Loading shelves...</p>
          ) : displayedSeries.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center">
              <Library className="mx-auto text-[var(--color-accent-deep)]" size={36} strokeWidth={1.5} />
              <p className="mt-4 font-serif text-xl font-bold text-[var(--color-primary-deep)]">Shelves are being arranged!</p>
              <p className="mt-2 text-[var(--color-muted)]">New series will appear here as the library grows.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {displayedSeries.map((s) => (
                <button key={s.id} onClick={() => setOpenSeries(s.id)} className="library-shelf text-left">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[var(--color-gold)] px-3 py-1 text-xs font-bold text-[var(--color-accent-deep)]">{s.cefr_level}{stageOf(s) ? (stageOf(s) === 'easy' ? ' · Easy' : ' · Core') : ''}</span>
                    {s.age_range && <span className="text-xs font-semibold text-[var(--color-muted)]">{s.age_range}</span>}
                  </div>
                  {s.cover_url && <img src={s.cover_url} alt="" className="mt-4 aspect-[4/3] w-full rounded-xl object-cover" loading="lazy" />} <h3 className="mt-5 font-serif text-2xl font-bold text-[var(--color-primary-deep)]">{s.title}</h3>
                  <p className="mt-2 leading-7 text-[var(--color-muted)]">{s.description}</p>
                  <span className="mt-6 inline-flex items-center gap-2 font-bold text-[var(--color-accent-deep)]">Open shelf <ArrowRight size={16} /></span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-12 rounded-[2rem] bg-[var(--color-primary)] p-8 text-[var(--color-page)] shadow-[0_8px_0_var(--color-accent-deep)] sm:p-10">
        <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--color-gold)]">{content.library_collection_label}</p>
            <h2 className="mt-2 font-serif text-3xl font-bold">{content.library_collection_heading}</h2>
            <p className="mt-3 max-w-xl leading-7 text-[var(--color-muted)]">{content.library_collection_paragraph}</p>
          </div>
          <button onClick={() => navigate('/')} className="flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--color-gold)] px-5 py-3 font-bold text-[var(--color-primary-deep)]">
            {content.library_collection_cta} <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}

function CinemaPage() {
  const { content } = useSiteContent();
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState<string | undefined>(undefined);
  const { videos, total, loading } = useCinemaVideos(page, 12, category);
  const totalPages = Math.ceil(total / 12);
  const [openVideo, setOpenVideo] = useState<CinemaVideo | null>(null);

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
      <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-gold)] px-4 py-2 text-sm font-bold text-[var(--color-accent-deep)]">
        <Clapperboard size={16} /> Cinema
      </div>
      <h1 className="mt-6 font-serif text-5xl font-bold leading-tight text-[var(--color-primary-deep)]">{content.cinema_heading}</h1>
      <p className="mt-4 max-w-xl text-lg leading-8 text-[var(--color-muted)]">{content.cinema_paragraph}</p>

      {openVideo && (
        <div className="mt-8 overflow-hidden rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-lg">
          <div className="aspect-video w-full bg-black">
            {openVideo.youtube_id && (
              <iframe
                src={`https://www.youtube.com/embed/${openVideo.youtube_id}`}
                title={openVideo.title}
                className="h-full w-full"
                allowFullScreen
              />
            )}
          </div>
          <div className="p-6">
            <h2 className="font-serif text-2xl font-bold text-[var(--color-primary-deep)]">{openVideo.title}</h2>
            {openVideo.description && <p className="mt-2 leading-7 text-[var(--color-muted)]">{openVideo.description}</p>}
            <button onClick={() => setOpenVideo(null)} className="mt-4 flex items-center gap-2 font-bold text-[var(--color-accent-deep)]">
              <ArrowRight size={17} className="rotate-180" /> Back to videos
            </button>
          </div>
        </div>
      )}

      {!openVideo && (
        <>
          <div className="mt-10 flex flex-wrap gap-3">
            <button onClick={() => setCategory(undefined)} className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${!category ? 'bg-[var(--color-primary)] text-white' : 'border border-[var(--color-border)] text-[var(--color-muted)] hover:bg-[var(--color-surface)]'}`}>
              All
            </button>
          </div>

          {loading ? (
            <p className="mt-8 text-[var(--color-muted)]">Loading videos...</p>
          ) : videos.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center">
              <Clapperboard className="mx-auto text-[var(--color-accent-deep)]" size={36} strokeWidth={1.5} />
              <p className="mt-4 font-serif text-xl font-bold text-[var(--color-primary-deep)]">The cinema is being set up!</p>
              <p className="mt-2 text-[var(--color-muted)]">Videos will appear here once they are added.</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => (
                <button key={video.id} onClick={() => setOpenVideo(video)} className="library-shelf text-left">
                  <div className="relative h-44 overflow-hidden rounded-2xl bg-[var(--color-section)]">
                    {video.thumbnail_url ? (
                      <img src={video.thumbnail_url} alt={video.title} className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Clapperboard className="text-[var(--color-accent-deep)]" size={32} strokeWidth={1.5} />
                      </div>
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/30">
                      <Play className="text-white" size={32} fill="white" />
                    </span>
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-bold text-[var(--color-primary-deep)]">{video.title}</h3>
                  {video.category && <span className="mt-1 block text-xs font-bold uppercase tracking-wide text-[var(--color-accent-deep)]">{video.category}</span>}
                </button>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1} className="rounded-full bg-[var(--color-primary)] px-4 py-2 font-bold text-white disabled:opacity-40">
                Previous
              </button>
              <span className="font-semibold text-[var(--color-muted)]">Page {page} of {totalPages}</span>
              <button onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="rounded-full bg-[var(--color-primary)] px-4 py-2 font-bold text-white disabled:opacity-40">
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function GameRoomPage() {
  const { content } = useSiteContent();
  const { games, loading } = useGames();
  const [activeGame, setActiveGame] = useState<Game | null>(null);
  const [playStatic, setPlayStatic] = useState(false);

  if (playStatic) {
    return <StaticGame onExit={() => setPlayStatic(false)} />;
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
      <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-gold)] px-4 py-2 text-sm font-bold text-[var(--color-accent-deep)]">
        <Gamepad2 size={16} /> Game Room
      </div>
      <h1 className="mt-6 font-serif text-5xl font-bold leading-tight text-[var(--color-primary-deep)]">{content.games_heading}</h1>
      <p className="mt-4 max-w-xl text-lg leading-8 text-[var(--color-muted)]">{content.games_paragraph}</p>

      {activeGame && activeGame.url && (
        <div className="mt-8 rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-lg">
          <div className="flex items-center justify-between p-5">
            <h2 className="font-serif text-2xl font-bold text-[var(--color-primary-deep)]">{activeGame.title}</h2>
            <button onClick={() => setActiveGame(null)} className="flex items-center gap-2 font-bold text-[var(--color-accent-deep)]">
              <ArrowRight size={17} className="rotate-180" /> Back to games
            </button>
          </div>
          <div className="aspect-video w-full bg-black">
            {activeGame.embed_mode === 'embedded' && activeGame.url ? (
              <iframe src={activeGame.url} title={activeGame.title} className="h-full w-full" allowFullScreen />
            ) : (
              <div className="flex h-full min-h-[50vh] flex-col items-center justify-center p-10 text-center text-white">
                <Gamepad2 size={48} strokeWidth={1.4} />
                <p className="mt-5 font-serif text-2xl font-bold">{activeGame.title}</p>
                <p className="mt-2 max-w-md text-[var(--color-muted)]">This game opens in its own window. The embedded experience will arrive here soon.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {!activeGame && (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <button onClick={() => setPlayStatic(true)} className="library-shelf text-left">
            <div className="h-44 overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-deep)]">
              <div className="flex h-full flex-col items-center justify-center gap-2">
                <Sparkles className="text-[var(--color-gold)]" size={40} strokeWidth={1.4} />
                <span className="font-serif text-lg font-bold text-[var(--color-gold)]">The Static</span>
              </div>
            </div>
            <h3 className="mt-4 font-serif text-xl font-bold text-[var(--color-primary-deep)]">Memory Match</h3>
            <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">Flip the cards and find matching pairs. A fun way to learn new words!</p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-4 py-2 font-bold text-white">
              <Play size={15} fill="white" /> Play now
            </span>
          </button>

          {loading ? (
            <p className="text-[var(--color-muted)]">Loading games...</p>
          ) : (
            <>
              {games.filter((g) => g.status === 'available').map((game) => (
                <button key={game.id} onClick={() => setActiveGame(game)} className="library-shelf text-left">
                  <div className="h-44 overflow-hidden rounded-2xl bg-[var(--color-primary)]">
                    <div className="flex h-full items-center justify-center">
                      <Gamepad2 className="text-[var(--color-gold)]" size={40} strokeWidth={1.4} />
                    </div>
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-bold text-[var(--color-primary-deep)]">{game.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">{game.description}</p>
                  <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-4 py-2 font-bold text-white">
                    <Play size={15} fill="white" /> Play now
                  </span>
                </button>
              ))}
              {games.filter((g) => g.status === 'coming_soon').map((game) => (
                <div key={game.id} className="rounded-3xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-7 text-left opacity-80">
                  <div className="flex h-44 items-center justify-center rounded-2xl bg-[var(--color-section)]">
                    <Lock className="text-[var(--color-accent-deep)]" size={36} strokeWidth={1.4} />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-bold text-[var(--color-primary-deep)]">{game.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">More games are coming soon! The Game Room is still growing.</p>
                </div>
              ))}
              {games.length < 20 &&
                Array.from({ length: Math.max(0, 3 - games.length) }).map((_, i) => (
                  <div key={`placeholder-${i}`} className="rounded-3xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-7 text-left opacity-60">
                    <div className="flex h-44 items-center justify-center rounded-2xl bg-[var(--color-section)]">
                      <Sparkles className="text-[var(--color-accent-deep)]" size={36} strokeWidth={1.4} />
                    </div>
                    <h3 className="mt-4 font-serif text-xl font-bold text-[var(--color-primary-deep)]">Coming soon</h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">More worlds, adventures and educational games are being prepared.</p>
                  </div>
                ))}
            </>
          )}
        </div>
      )}
    </section>
  );
}

function AboutPage() {
  const navigate = useNavigate();
  const { content } = useSiteContent();
  return (
    <section className="mx-auto max-w-4xl px-5 py-16 lg:px-8 lg:py-24">
      <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-section)] px-4 py-2 text-sm font-bold text-[var(--color-primary)]">
        <GraduationCap size={16} /> About Us
      </div>
      <h1 className="mt-6 font-serif text-5xl font-bold leading-tight text-[var(--color-primary-deep)]">{content.about_heading}</h1>
      <div className="mt-8 space-y-6 text-lg leading-8 text-[var(--color-muted)]">
        <p>{content.about_p1}</p>
        <p>{content.about_p2}</p>
        <p>{content.about_p3}</p>
        <p>{content.about_p4}</p>
      </div>
      <button onClick={() => navigate('/library')} className="mt-9 flex items-center gap-3 rounded-full bg-[var(--color-accent)] px-6 py-4 font-bold text-white shadow-[0_8px_0_var(--color-accent-deep)] transition hover:-translate-y-0.5">
        {content.about_cta} <ArrowRight size={18} />
      </button>
    </section>
  );
}

function TermsPage() {
  const { content } = useSiteContent();
  return (
    <section className="mx-auto max-w-4xl px-5 py-16 lg:px-8 lg:py-24">
      <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-section)] px-4 py-2 text-sm font-bold text-[var(--color-primary)]">
        <ScrollText size={16} /> Terms of Use
      </div>
      <h1 className="mt-6 font-serif text-5xl font-bold leading-tight text-[var(--color-primary-deep)]">{content.terms_heading}</h1>
      <div className="mt-8 space-y-6 leading-8 text-[var(--color-muted)]">
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.terms_s1_heading}</h2>
          <p className="mt-2">{content.terms_s1_body}</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.terms_s2_heading}</h2>
          <p className="mt-2">{content.terms_s2_body}</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.terms_s3_heading}</h2>
          <p className="mt-2">{content.terms_s3_body}</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.terms_s4_heading}</h2>
          <p className="mt-2">{content.terms_s4_body}</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.terms_s5_heading}</h2>
          <p className="mt-2">{content.terms_s5_body}</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.terms_s6_heading}</h2>
          <p className="mt-2">{content.terms_s6_body}</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.terms_s7_heading}</h2>
          <p className="mt-2">{content.terms_s7_body}</p>
        </div>
      </div>
    </section>
  );
}

function PrivacyPage() {
  const { content } = useSiteContent();
  return (
    <section className="mx-auto max-w-4xl px-5 py-16 lg:px-8 lg:py-24">
      <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-section)] px-4 py-2 text-sm font-bold text-[var(--color-primary)]">
        <Shield size={16} /> Privacy Policy
      </div>
      <h1 className="mt-6 font-serif text-5xl font-bold leading-tight text-[var(--color-primary-deep)]">{content.privacy_heading}</h1>
      <div className="mt-8 space-y-6 leading-8 text-[var(--color-muted)]">
        <p>{content.privacy_intro}</p>
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.privacy_s1_heading}</h2>
          <p className="mt-2">{content.privacy_s1_body}</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.privacy_s2_heading}</h2>
          <p className="mt-2">{content.privacy_s2_body}</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.privacy_s3_heading}</h2>
          <p className="mt-2">{content.privacy_s3_body}</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.privacy_s4_heading}</h2>
          <p className="mt-2">{content.privacy_s4_body}</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-[var(--color-primary-deep)]">{content.privacy_s5_heading}</h2>
          <p className="mt-2">{content.privacy_s5_body}</p>
        </div>
      </div>
    </section>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const { content } = useSiteContent();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const result = mode === 'signin' ? await signIn(email, password) : await signUp(email, password, name);
    setBusy(false);
    if (result.error) {
      setError(result.error);
    } else {
      navigate('/');
    }
  };

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md items-center px-5 py-16 lg:px-8">
      <div className="w-full rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 shadow-lg">
        <h1 className="font-serif text-3xl font-bold text-[var(--color-primary-deep)]">{mode === 'signin' ? content.auth_signin_heading : content.auth_signup_heading}</h1>
        <p className="mt-2 text-[var(--color-muted)]">{mode === 'signin' ? content.auth_signin_paragraph : content.auth_signup_paragraph}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-sm font-bold text-[var(--color-primary-deep)]">Display name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-4 py-3 outline-none focus:border-[var(--color-primary)]"
                placeholder="Your name"
              />
            </div>
          )}
          <div>
            <label className="block text-sm font-bold text-[var(--color-primary-deep)]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-4 py-3 outline-none focus:border-[var(--color-primary)]"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-[var(--color-primary-deep)]">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--color-border)] bg-white px-4 py-3 outline-none focus:border-[var(--color-primary)]"
              placeholder="At least 6 characters"
            />
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[var(--color-accent)] px-6 py-4 font-bold text-white shadow-[0_6px_0_var(--color-accent-deep)] transition hover:-translate-y-0.5 disabled:opacity-50"
          >
            {busy ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <button
          onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
          className="mt-5 block w-full text-center text-sm font-semibold text-[var(--color-accent-deep)]"
        >
          {mode === 'signin' ? "Don't have an account? Register here" : 'Already have an account? Sign in'}
        </button>
      </div>
    </section>
  );
}

function UnderConstructionPage() {
  const navigate = useNavigate();
  const { content } = useSiteContent();
  const { slug } = useParams<{ slug: string }>();
  const section = futureSections.find((s) => s.slug === slug);
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-3xl items-center px-5 py-20 text-center lg:px-8">
      <div className="mx-auto">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[var(--color-section)] text-[var(--color-primary)]">
          <span className="text-5xl">{section?.icon || '✨'}</span>
        </div>
        <p className="mt-8 text-sm font-bold uppercase tracking-[0.2em] text-[var(--color-accent-deep)]">{content.future_badge}</p>
        <h1 className="mt-4 font-serif text-5xl font-bold leading-tight text-[var(--color-primary-deep)]">{section?.label || 'This section'} {content.future_heading_suffix}</h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-[var(--color-muted)]">
          {content.future_paragraph}
        </p>
        <button
          onClick={() => navigate('/')}
          className="mt-9 inline-flex items-center gap-3 rounded-full bg-[var(--color-accent)] px-6 py-4 font-bold text-white shadow-[0_8px_0_var(--color-accent-deep)] transition hover:-translate-y-0.5"
        >
          <ArrowRight size={18} className="rotate-180" /> {content.future_cta}
        </button>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Shell />
      </BrowserRouter>
    </AuthProvider>
  );
}
