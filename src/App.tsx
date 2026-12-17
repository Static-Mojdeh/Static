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
    
  const goToLanding = (next: number) => {
    const target = Math.max(0, Math.min(libraryLandings.length - 1, next));
    if (target === landing) return;
    
    setLanding(target);
  };
  const moveLanding = (by: number) => goToLanding(landing + by);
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
  // Reversible two-floor trial; the usual library remains the default.
  const [walkTrial, setWalkTrial] = useState(false);
  const [stepsOn, setStepsOn] = useState(false);
  const [stepAudio] = useState(() => ({ ctx: null as AudioContext | null, noise: null as AudioBuffer | null, bus: null as GainNode | null, at: 0, y: 0, since: 0 }));
  useEffect(() => () => { if (stepAudio.ctx) void stepAudio.ctx.close().catch(() => {}); }, [stepAudio]);
  useEffect(() => {
    if (walkTrial && !openBook && !openSeries) document.getElementById('library-walk-scroll')?.focus({preventScroll:true});
  }, [walkTrial, openBook, openSeries]);
  const toggleSteps = async () => {
    if (stepsOn) {
      if (stepAudio.bus && stepAudio.ctx) stepAudio.bus.gain.setTargetAtTime(0, stepAudio.ctx.currentTime, .015);
      setStepsOn(false);
      return;
    }
    try {
      if (!stepAudio.ctx || stepAudio.ctx.state === 'closed') {
        const AudioCtor = window.AudioContext || (window as Window & {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
        if (!AudioCtor) return;
        const ctx = new AudioCtor();
        const bus = ctx.createGain();
        bus.gain.value = 0;
        bus.connect(ctx.destination);
        const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .21), ctx.sampleRate);
        const data = noise.getChannelData(0);
        let prev = 0;
        for (let i = 0; i < data.length; i++) { prev = .84 * prev + .16 * (Math.random() * 2 - 1); data[i] = prev; }
        Object.assign(stepAudio, {ctx, bus, noise});
      }
      const audio = stepAudio.ctx;
      if (!audio) return;
      await audio.resume();
      stepAudio.bus?.gain.setTargetAtTime(.82, audio.currentTime, .009);
      stepAudio.since = 0;
      setStepsOn(true);
      walkScrolled(stepAudio.y, true);
    } catch { setStepsOn(false); }
  };
  const walkScrolled = (y: number, sample = false) => {
    const distance = Math.min(115, Math.abs(y - stepAudio.y));
    stepAudio.y = y;
    const { ctx, noise, bus } = stepAudio;
          if ((!stepsOn && !sample) || openSeries || !ctx || ctx.state !== 'running' || !noise || !bus || (!sample && distance < 1)) return;
    stepAudio.since += distance;
    const t = ctx.currentTime;
    if (!sample && (stepAudio.since < 54 || t - stepAudio.at < .20)) return;
    stepAudio.since = 0;
    stepAudio.at = t;
    const source = ctx.createBufferSource();
    const low = ctx.createBiquadFilter();
    const env = ctx.createGain();
    source.buffer = noise;
    source.playbackRate.value = .92 + Math.random() * .18;
    low.type = 'lowpass'; low.frequency.value = 380 + Math.random() * 120; low.Q.value = .45;
    env.gain.setValueAtTime(.001, t);
    env.gain.linearRampToValueAtTime(.8, t + .018);
    env.gain.exponentialRampToValueAtTime(.14, t + .064);
    env.gain.linearRampToValueAtTime(.26, t + .083);
    env.gain.exponentialRampToValueAtTime(.001, t + .18);
    source.connect(low).connect(env).connect(bus);
    source.start(t); source.stop(t + .20);
    source.onended = () => { source.disconnect(); low.disconnect(); env.disconnect(); };
  };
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
        /* Illustrated backdrop from the approved Secret Library concept. */
        .ml-hall{grid-template-columns:minmax(0,1fr) minmax(160px,34%);background-color:#211722;background-image:linear-gradient(90deg,#170c0b10,#140d1630),url(data:image/webp;base64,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);background-size:cover;background-position:center center}
        .ml-windows,.ml-stairs svg{display:none}
        .ml-landing{margin-left:9vw;width:calc(100% - 9vw);max-width:820px;margin-top:4vh}
        .ml-case{background:linear-gradient(145deg,#45241bba,#281414d9);border-color:#774324ad;border-top-color:#b37a43a8;border-bottom-color:#6b3e24;box-shadow:0 9px 22px #110706b0,inset 0 0 18px #140e0c9c}
        .ml-peek{top:1%;left:42%;filter:drop-shadow(0 3px 4px #17122c)}
        .ml-climb{bottom:3%;right:6%}
        .ml-spine-art img{transform:scale(1.17);transform-origin:50% 70%}
        @media(max-width:720px){.ml-hall{grid-template-columns:minmax(0,1fr) 19%;background-position:60% center}.ml-landing{margin-left:0;width:100%;margin-top:2vh}.ml-peek{left:0;top:12%}.ml-climb{right:0}}

        /* Seat the Pre-A1 spines on the shelf built into the backdrop. */
        .ml-hall{container-type:size}
        .ml-spine{position:relative;flex:0 0 clamp(69px,8.5vw,111px);height:clamp(125px,27vh,215px);min-height:0;padding:12px 5px 11px;border-radius:7px 10px 9px 6px;border-left:3px solid #ebd0a16e;border-right:2px solid #1b0e0a;box-shadow:inset 4px 0 5px #ffffff36,inset -8px 0 9px #0007,2px 1px 3px #0e080ba0,5px 8px 9px #0e080b72}
        .ml-spine::before,.ml-spine::after{content:'';position:absolute;left:0;right:0;height:3px;pointer-events:none;background:linear-gradient(90deg,#a97838,#efd69a 32%,#af7a3d 67%,#614221);box-shadow:0 1px 2px #1c100d88}
        .ml-spine::before{top:6px}.ml-spine::after{bottom:6px}
        .ml-spine-art{height:54%;min-height:0;flex:none;overflow:hidden;border:1px solid #e3b87dbb;border-radius:4px 5px 3px 3px}
        .ml-spine-art img{width:100%;height:100%;object-fit:cover;object-position:center 73%;transform:scale(1.43);transform-origin:50% 79%}
        .ml-spine-lettering{font-size:clamp(12px,1.3vw,17px);font-weight:700;line-height:1.06;padding:4px 0 0;text-wrap:balance}
        .ml-ledges{align-items:flex-end}
        .ml-case:has(.ml-empty) .ml-ledges{min-height:31px;padding-block:3px}
        #magic-library-room[aria-label$="Pre-A1"] .ml-spine[title="Little Leaves"]{display:none}
        #magic-library-room[aria-label$="Pre-A1"] .ml-landing{position:absolute;left:calc(50% - max(26cqw,46.22cqh));bottom:calc(50% - max(16cqw,28.44cqh));width:max(33cqw,58.67cqh);max-height:none;margin:0;padding:0 2px;overflow:visible}
        #magic-library-room[aria-label$="Pre-A1"] .ml-case{border:0;background:none;box-shadow:none;padding:0;margin:0}
        #magic-library-room[aria-label$="Pre-A1"] .ml-ledges{justify-content:center;align-items:flex-end;gap:clamp(4px,.8vw,11px);min-height:0;padding:4px 1px 1px}
        #magic-library-room[aria-label$="Pre-A1"] .ml-level{margin-bottom:clamp(12px,3.1vh,38px);font-size:clamp(24px,3vw,42px)}
        @media(max-width:720px){
          #magic-library-room[aria-label$="Pre-A1"] .ml-hall{background-position:38% center}
          #magic-library-room[aria-label$="Pre-A1"] .ml-landing{left:9%;width:79%;bottom:21.5%;margin:0}
          .ml-spine{flex-basis:clamp(66px,19vw,92px);height:clamp(110px,22vh,175px)}
          #magic-library-room[aria-label$="Pre-A1"] .ml-level{margin-bottom:24px}
        }

        .ml-stairs{grid-column:2;grid-row:1}
        #magic-library-room[aria-label$="Pre-A1"] .ml-landing{bottom:calc(50% - max(17.3cqw,30.76cqh))}
        @media(max-width:720px){#magic-library-room[aria-label$="Pre-A1"] .ml-landing{bottom:19.4%}}

        /* One concealed landing at a time. Upper floors share the physical shelf, split into Easy and Core. */
        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-landing{position:absolute;left:calc(50% - max(26cqw,46.22cqh));bottom:calc(50% - max(17.3cqw,30.76cqh));width:max(33cqw,58.67cqh);max-height:none;margin:0;padding:0 3px;overflow:visible;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto auto;column-gap:clamp(9px,1.2vw,18px);row-gap:clamp(7px,1.5vh,14px);align-items:end}
        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-level{grid-column:1/-1;grid-row:1;margin:0 auto 4px;box-shadow:0 4px 12px #170c0bbb,inset 0 0 0 2px #41251466}
        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-case{width:100%;min-width:0;background:none;border:none;box-shadow:none;padding:0;margin:0;grid-row:3}
        .ml-case[aria-label="Easy shelf"]{grid-column:1}.ml-case[aria-label="Core shelf"]{grid-column:2}
        .ml-case[aria-label="Core shelf"]::before{content:'';position:absolute;top:16px;bottom:0;left:-8px;width:5px;background:linear-gradient(90deg,#3b1b15,#b77b45 50%,#5c301d);box-shadow:0 0 5px #080506;border-radius:3px}
        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-case .ml-plaque{margin:0 auto 7px;padding:3px 12px;font-size:clamp(11px,1.35vw,16px);white-space:nowrap}
        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-ledges{min-height:clamp(110px,25.5vh,205px);justify-content:safe center;gap:clamp(3px,.55vw,8px);overflow-x:auto;overflow-y:hidden;padding:5px 2px 1px;scrollbar-width:thin}
        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-spine{flex-basis:clamp(61px,7vw,103px);height:clamp(105px,25vh,199px);min-height:0}
        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-empty{max-width:12em;align-self:center;padding:7px;line-height:1.2;font-size:clamp(11px,1.1vw,15px);text-shadow:0 2px 3px #130711}
        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-case[aria-label="More stories shelf"]{grid-row:2;grid-column:1/-1;width:auto;max-width:100%;justify-self:center;display:flex;align-items:center;gap:10px;background:#2b160eb8;border-radius:5px;border:1px solid #b47b466e;padding:2px 9px}
        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-case[aria-label="More stories shelf"] .ml-plaque{margin:0;flex:none;font-size:11px;padding:2px 7px;background:#dfba7a}
        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-case[aria-label="More stories shelf"] .ml-ledges{min-height:32px;padding:3px;justify-content:flex-start}
        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-case[aria-label="More stories shelf"] .ml-spine{height:28px;flex-basis:auto;padding:2px 9px;min-width:60px;white-space:nowrap;border-radius:4px}
        .ml-case[aria-label="More stories shelf"] .ml-spine-art,.ml-case[aria-label="More stories shelf"] .ml-spine::before,.ml-case[aria-label="More stories shelf"] .ml-spine::after{display:none}.ml-case[aria-label="More stories shelf"] .ml-spine-lettering{font-size:11px;padding:0}
        .ml-hall::after{content:'';position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(ellipse at 86% 12%,var(--ml-window-glow,transparent),transparent 66%);mix-blend-mode:screen}.ml-stairs{z-index:1}
        .ml-room[aria-label$=", A1"]{--ml-window-glow:#ffb76b24}.ml-room[aria-label$=", A2"]{--ml-window-glow:#35988342}.ml-room[aria-label$=", B1"]{--ml-window-glow:#5c99e14a}.ml-room[aria-label$=", B2"]{--ml-window-glow:#8563cf51}.ml-room[aria-label$=", C1"]{--ml-window-glow:#c873ab50}.ml-room[aria-label$=", C2"]{--ml-window-glow:#d2a54c53}
        .ml-room[aria-label$=", A2"] .ml-level{background:linear-gradient(160deg,#d3eab4,#78a583)}.ml-room[aria-label$=", B1"] .ml-level{background:linear-gradient(160deg,#d9eaf9,#84a9dd)}.ml-room[aria-label$=", B2"] .ml-level{background:linear-gradient(160deg,#ece0f7,#a68bc6)}.ml-room[aria-label$=", C1"] .ml-level{background:linear-gradient(160deg,#ffdde7,#ca85ab)}
        @media(max-width:720px){
          #magic-library-room:not([aria-label$="Pre-A1"]) .ml-hall{background-position:38% center}
          #magic-library-room:not([aria-label$="Pre-A1"]) .ml-landing{left:5%;width:87%;bottom:19.4%;column-gap:10px;row-gap:9px}
          #magic-library-room:not([aria-label$="Pre-A1"]) .ml-ledges{min-height:clamp(105px,20vh,165px)}
          #magic-library-room:not([aria-label$="Pre-A1"]) .ml-spine{flex-basis:clamp(56px,16vw,83px);height:clamp(100px,19.5vh,157px)}
          .ml-room .ml-controls{bottom:max(42px,env(safe-area-inset-bottom))}
        }

        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-case:not([aria-label="More stories shelf"]) .ml-spine-art{height:50%}
        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-case:not([aria-label="More stories shelf"]) .ml-spine-lettering{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;flex:0 1 auto;align-self:stretch;margin:auto 0;text-align:center;font-size:clamp(11px,1vw,14px);line-height:1.12;overflow:hidden;overflow-wrap:normal;padding:2px 0 0;text-wrap:balance}
        @media(max-height:540px){#magic-library-room:not([aria-label$="Pre-A1"]) .ml-case:not([aria-label="More stories shelf"]) .ml-spine-lettering{-webkit-line-clamp:3}}

        #magic-library-room:not([aria-label$="Pre-A1"]) .ml-case:not([aria-label="More stories shelf"]) .ml-spine-lettering{font-size:clamp(10px,.91vw,13px);letter-spacing:-.018em}
            /* Keep legacy shelf data intact, but show only the new library shelves. */
            #magic-library-room .ml-case[aria-label='More stories shelf']{display:none!important}
            
      
            #magic-library-room .ml-walk > .ml-walk-floor,#magic-library-room .ml-walk > .ml-walk-flight{display:none!important}
            .ml-continuous-world.ml-world-extended{--ext-height:calc(var(--art-width)*2.866667);--ext-overlap:calc(var(--art-width)*.031);--upper-focus:72cqh;--whole-height:calc(var(--art-height) + var(--ext-height) - var(--ext-overlap));--art-offset:calc(var(--upper-focus) - var(--ext-height)*.1785);height:calc(var(--whole-height) + var(--art-offset) + var(--art-tail))}
            .ml-world-extended>.ml-continuous-painting{top:calc(var(--art-offset) + var(--ext-height) - var(--ext-overlap));box-shadow:none}
            .ml-world-extended>.ml-extension-painting{top:var(--art-offset);height:var(--ext-height);z-index:1;pointer-events:none}
            .ml-extension-painting>img{mask-image:linear-gradient(black 98.92%,transparent 100%)}
            .ml-extension-shelf{bottom:auto;transform:translateY(-100%);grid-template-columns:1fr 1fr;column-gap:8%;row-gap:3px;pointer-events:auto}
            #magic-library-room .ml-extension-shelf .ml-level{font-size:clamp(15px,calc(var(--art-width)*.027),32px);margin:0 auto 3px}
            #magic-library-room .ml-extension-shelf .ml-case::before{display:none!important}
            #magic-library-room .ml-extension-shelf .ml-ledges{height:clamp(35px,calc(var(--art-width)*.065),83px)}
            #magic-library-room .ml-extension-shelf .ml-spine{flex-basis:clamp(29px,calc(var(--art-width)*.058),70px)}
            #magic-library-room .ml-extension-shelf .ml-spine-lettering{font-size:clamp(7px,calc(var(--art-width)*.0095),12px)}
            #magic-library-room .ml-extension-shelf .ml-ledges{height:clamp(48px,calc(var(--art-width)*.07),94px)!important}
            #magic-library-room .ml-extension-shelf .ml-ledges .ml-spine{height:100%!important;flex-basis:clamp(38px,calc(var(--art-width)*.061),78px)!important}
            #magic-library-room .ml-extension-shelf .ml-spine .ml-spine-art{height:47%!important}
            #magic-library-room .ml-extension-shelf .ml-spine .ml-spine-lettering{display:-webkit-box!important;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:normal;word-break:normal;white-space:normal;line-height:1.06;font-size:clamp(7px,calc(var(--art-width)*.0088),11px)!important;padding:1px 2px}
            #magic-library-room .ml-extension-shelf[data-level='C2'] .ml-empty{color:#47351d;text-shadow:none}
            #magic-library-room .ml-extension-shelf[data-level='A2'] .ml-level{background:linear-gradient(#d0e8fb,#83acd2);color:#162c53}
            #magic-library-room .ml-extension-shelf[data-level='B1'] .ml-level{background:linear-gradient(#f9d4ae,#d88c61);color:#472216}
            #magic-library-room .ml-extension-shelf[data-level='B2'] .ml-level{background:linear-gradient(#ffeeaa,#d9a355);color:#4b3015}
            #magic-library-room .ml-extension-shelf[data-level='C1'] .ml-level{background:linear-gradient(#eecfe2,#c58cae);color:#412037}
            #magic-library-room .ml-extension-shelf[data-level='C2'] .ml-level{background:linear-gradient(#fff4d6,#e3c78b);color:#4a3319}
            @media(max-width:720px){.ml-continuous-world.ml-world-extended{--upper-focus:53cqh}.ml-extension-shelf{column-gap:6%}}
            .ml-continuous-world{--art-width:min(100cqw,187cqh);--art-height:calc(var(--art-width) * 1.5);--upper-focus:67cqh;--lower-clearance:31cqh;--art-offset:calc(var(--upper-focus) - var(--art-height) * .348);--art-tail:calc(var(--lower-clearance) - var(--art-height) * .236);position:relative;flex:0 0 auto;width:100%;height:calc(var(--art-height) + var(--art-offset) + var(--art-tail));overflow:hidden;background:radial-gradient(ellipse at center,#332b21,#110e0d 76%)}
            .ml-continuous-painting{position:absolute;top:var(--art-offset);left:50%;width:var(--art-width);height:var(--art-height);transform:translateX(-50%);box-shadow:0 0 36px #000a}
            .ml-continuous-painting>img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block}
            .ml-continuous-shelf{position:absolute;display:grid;align-content:end;gap:8px;color:#fff2d1}
            .ml-continuous-shelf--lower{left:16%;width:49%;bottom:23.65%}
            .ml-continuous-shelf--upper{left:14.5%;width:54%;bottom:65.2%;grid-template-columns:1fr 1fr;gap:8px 12%}
            #magic-library-room .ml-continuous-shelf .ml-level{grid-column:1/-1;justify-self:center;margin:0 auto clamp(4px,1cqh,10px);font-size:clamp(16px,calc(var(--art-width)*.035),37px);padding:.13em .52em}
            #magic-library-room .ml-continuous-shelf--upper .ml-level{background:linear-gradient(145deg,#e5ead4,#91bca8);color:#12342f}
            #magic-library-room .ml-continuous-shelf .ml-case{min-height:0;padding:0;align-self:stretch;display:grid;grid-template-rows:max-content 1fr;border:0;background:none;box-shadow:none}
            #magic-library-room .ml-continuous-shelf--lower .ml-case{display:block}
            #magic-library-room .ml-continuous-shelf .ml-plaque{justify-self:center;width:max-content;margin:0 auto 3px;font-size:clamp(9px,calc(var(--art-width)*.015),14px);padding:2px 7px}
            #magic-library-room .ml-continuous-shelf .ml-ledges{height:clamp(56px,calc(var(--art-width)*.15),148px);min-height:0;display:flex;justify-content:center;align-items:flex-end;gap:clamp(4px,.6cqw,9px);padding:0;overflow-x:auto}
            #magic-library-room .ml-continuous-shelf .ml-empty{align-self:center;text-align:center;font-size:clamp(8px,1.05cqw,13px)}
            #magic-library-room .ml-continuous-shelf .ml-spine{flex:0 0 clamp(32px,calc(var(--art-width)*.083),82px);height:100%;margin:0}
            #magic-library-room .ml-continuous-shelf .ml-spine-art{height:50%}
            #magic-library-room .ml-continuous-shelf .ml-spine-lettering{font-size:clamp(7px,calc(var(--art-width)*.011),13px);line-height:1.05}
            @media(max-width:720px){.ml-continuous-world{--upper-focus:48cqh;--lower-clearance:37cqh}}
            #magic-library-room .ml-walk {position:absolute;inset:0;z-index:2;display:flex;flex-direction:column-reverse;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#b98c4c #20170f;background:#20170f;outline:none;scroll-behavior:auto}
            #magic-library-room:has(.ml-walk) > .ml-hall,#magic-library-room:has(.ml-walk) > .ml-controls{display:none}
            #magic-library-room .ml-walk .ml-walk-floor{position:relative;inset:auto;flex:0 0 100%;height:100%;min-height:100%;display:block;padding:0;overflow:hidden;animation:none!important;transform:none!important}
            #magic-library-room .ml-walk .ml-walk-floor:after{display:none}
            .ml-walk-floor--upper:before{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(112deg,#0c3839b8,transparent 78%),radial-gradient(ellipse at 42% 63%,#56aa9b55,transparent 45%);mix-blend-mode:color}
            .ml-walk-shelf{position:absolute;left:calc(50% - max(21cqw,36cqh));width:max(26cqw,45cqh);bottom:calc(50% - max(16.1cqw,28.1cqh));display:grid;gap:10px;align-content:end;color:#fff0cf}
            .ml-walk-shelf .ml-level{justify-self:center;margin:0 auto 10px}
            .ml-walk-shelf .ml-case{min-height:0;padding:0;border:0;background:none;box-shadow:none;align-self:end}
            .ml-walk-shelf .ml-plaque{margin:0 auto 7px;text-align:center;width:max-content}
            .ml-walk-shelf .ml-ledges{display:flex;min-height:0;justify-content:center;align-items:end;gap:8px;padding:0;overflow-x:auto}
            .ml-walk-shelf .ml-spine{height:clamp(100px,24cqh,177px);flex:0 0 clamp(53px,5.7cqw,88px);margin:0}
            .ml-walk-shelf .ml-spine-art{height:50%}
            .ml-walk-shelf .ml-spine-lettering{font-size:clamp(9px,1cqw,14px)}
            .ml-walk-floor--upper .ml-walk-shelf{grid-template-columns:1fr 1fr;column-gap:12px;padding:12px 6px 0;border:1px solid #b38e4d66;border-bottom:0;border-radius:48% 48% 2px 2px / 28% 28% 2px 2px;background:linear-gradient(160deg,#123637db,#192320ee);box-shadow:inset 0 12px 32px #15191188}
            .ml-walk-floor--upper .ml-level{grid-column:1/-1;background:linear-gradient(145deg,#c5e8cf,#7eb7a5);color:#18382f}
            .ml-walk-floor--upper .ml-case:first-of-type .ml-ledges{min-height:clamp(100px,24cqh,177px);align-items:center}
            .ml-walk-flight{position:relative;flex:0 0 clamp(155px,30cqh,254px);overflow:hidden;background:linear-gradient(90deg,#27170ef0 0%,#30231760 57%,#141d25bd 100%),repeating-linear-gradient(0deg,#3c3127 0 27px,#251c16 28px 30px);box-shadow:inset 0 15px 32px #160e0dcc,inset 0 -15px 32px #160e0dcc;border-top:2px solid #4b3827;border-bottom:2px solid #543d27}
            .ml-walk-flight svg{display:block;position:absolute;inset:0;width:100%;height:100%}
            .ml-walk-panel{position:absolute;z-index:3;bottom:max(15px,env(safe-area-inset-bottom));left:clamp(8px,2vw,27px);display:flex;align-items:center;gap:7px;flex-wrap:wrap;max-width:86%}
            .ml-walk-panel .ml-pill{font-size:12px;padding:6px 9px;min-height:34px;white-space:nowrap}
            .ml-walk-hint{color:#fff0ca;background:#261a13e8;font-size:12px;padding:7px 9px;border:1px solid #a77e49;border-radius:5px}
            .ml-walk-hint--touch{display:none}
            #magic-library-room .ml-walk-floor--upper .ml-walk-shelf .ml-case{align-self:stretch;display:grid;grid-template-rows:max-content 1fr}
            #magic-library-room .ml-walk-floor--upper .ml-walk-shelf .ml-case .ml-ledges{height:clamp(100px,24cqh,177px);min-height:0}
            #magic-library-room .ml-walk-floor--upper .ml-walk-shelf .ml-empty{align-self:center}
            @media(max-width:720px){#magic-library-room .ml-walk-floor--upper .ml-walk-shelf .ml-case .ml-ledges{height:clamp(94px,17cqh,138px)}}
            #magic-library-room .ml-walk-flight .ml-walk-bridge-art{position:absolute;inset:0;display:block;pointer-events:none;opacity:.42;animation:none!important;background-position:center 15%;mask-image:linear-gradient(transparent,#000 32%,#000 68%,transparent)}
            #magic-library-room .ml-walk-flight .ml-walk-bridge-art:after{display:none}
            @media(pointer:coarse){.ml-walk-hint--touch{display:inline}.ml-walk-hint--wheel{display:none}}
            @media(max-width:720px){#magic-library-room .ml-walk .ml-walk-floor{background-position:38% center}.ml-walk-shelf{width:83%;left:8.5%;bottom:19.4%}.ml-walk-shelf .ml-spine{height:clamp(94px,17cqh,138px);flex-basis:clamp(48px,15cqw,66px)}.ml-walk-floor--upper .ml-case:first-of-type .ml-ledges{min-height:clamp(94px,17cqh,138px)}.ml-walk-flight svg{width:154%;left:-44%}.ml-walk-panel{bottom:max(33px,env(safe-area-inset-bottom))}}
        `}</style>
        {walkTrial && <div id="library-walk-scroll" className="ml-walk" role="region" aria-label="Library staircase from Pre-A1 to C2" tabIndex={0}
          onWheel={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}
          onScroll={(e) => walkScrolled(e.currentTarget.scrollTop)}>
          <div className="ml-continuous-world ml-world-extended">
            <div className="ml-continuous-painting">
              <img src="/the-static-stairwell.svg" alt="" width={940} height={1410} draggable={false} />
              <section className="ml-continuous-shelf ml-continuous-shelf--lower" aria-label="Pre-A1 landing">
                <h1 className="ml-level">Pre-A1</h1>
                {libraryShelf('', series.filter((s) => s.cefr_level === 'Pre-A1' && s.title !== 'Little Leaves'))}
              </section>
              <section className="ml-continuous-shelf ml-continuous-shelf--upper" aria-label="A1 landing">
                <h1 className="ml-level">A1</h1>
                {libraryShelf('Easy', series.filter((s) => s.cefr_level === 'A1' && stageOfRoomSeries(s) === 'easy'))}
                {libraryShelf('Core', series.filter((s) => s.cefr_level === 'A1' && stageOfRoomSeries(s) === 'core'))}
              </section>
            </div>
            <div className="ml-continuous-painting ml-extension-painting">
              <img src="/the-static-upper-stairwell.svg" alt="" width={660} height={1892} loading="lazy" draggable={false} />
              <div aria-hidden="true" style={{position:'absolute',left:'61.5234%',top:'41.5531%',width:'38.4766%',pointerEvents:'none'}}>
                <img src="/the-static-stair-join-repairs.svg" alt="" width={272} height={1705} loading="lazy" draggable={false} style={{display:'block',width:'100%',height:'auto'}} />
              </div>
              {[
                {level:'A2', ledge:95.15, left:18.8, width:53.3},
                {level:'B1', ledge:78.65, left:19.2, width:53.4},
                {level:'B2', ledge:63.5, left:19, width:53.3},
                {level:'C1', ledge:40.28, left:14.8, width:57.4},
                {level:'C2', ledge:17.85, left:17.8, width:60.8},
              ].map(({level, ledge, left, width}) => (
                <section key={level} className="ml-continuous-shelf ml-extension-shelf" data-level={level} aria-label={level + ' landing'} style={{top:ledge+'%',left:left+'%',width:width+'%'}}>
                  <h1 className="ml-level">{level}</h1>
                  {libraryShelf('Easy', series.filter((s) => s.cefr_level === level && stageOfRoomSeries(s) === 'easy'))}
                  {libraryShelf('Core', series.filter((s) => s.cefr_level === level && stageOfRoomSeries(s) === 'core'))}
                </section>
              ))}
            </div>
          </div>
          <div className="ml-hall ml-walk-floor" aria-label="Pre-A1 landing">
            <div className="ml-walk-shelf"><h1 className="ml-level">Pre-A1</h1>{libraryShelf('', series.filter((s) => s.cefr_level === 'Pre-A1' && s.title !== 'Little Leaves'))}</div>
          </div>
          <div className="ml-walk-flight" aria-hidden="true">
            <div className="ml-hall ml-walk-bridge-art"/>
            <svg viewBox="0 0 1200 260" preserveAspectRatio="none">
              <defs><linearGradient id="walk-stone" x2=".25" y2="1"><stop stopColor="#73634e"/><stop offset="1" stopColor="#392c24"/></linearGradient><linearGradient id="walk-carpet"><stop stopColor="#15252f"/><stop offset=".48" stopColor="#2d5461"/><stop offset="1" stopColor="#162d39"/></linearGradient></defs>
              {Array.from({length:11}, (_, i) => { const y = i * 26 - 3; const x = 898 - 125 * Math.sin(i * Math.PI / 12); const half = 110 + i * 2; return <g key={i}><path d={`M${x-half} ${y}h${half*2}l14 29h${-half*2-28}z`} fill="url(#walk-stone)" stroke="#3b2e25" strokeWidth="2"/><path d={`M${x-half*.57} ${y}h${half*1.14}l9 28h${-half*1.14-18}z`} fill="url(#walk-carpet)" stroke="#927448" strokeWidth="1.5"/><path d={`M${x-half-10} ${y+25}h${half*2+20}`} stroke="#18171c" opacity=".55" strokeWidth="3"/></g>; })}
              <path d="M781 -8 Q564 112 639 268 M1012 -8 Q926 117 963 268" fill="none" stroke="#2b180f" strokeWidth="13"/>
              <path d="M781 -8 Q564 112 639 268 M1012 -8 Q926 117 963 268" fill="none" stroke="#9d7245" strokeWidth="4"/>
            </svg>
          </div>
          <div className="ml-hall ml-walk-floor ml-walk-floor--upper" aria-label="A1 landing">
            <div className="ml-walk-shelf"><h1 className="ml-level">A1</h1>{libraryShelf('Easy', series.filter((s) => s.cefr_level === 'A1' && stageOfRoomSeries(s) === 'easy'))}{libraryShelf('Core', series.filter((s) => s.cefr_level === 'A1' && stageOfRoomSeries(s) === 'core'))}</div>
          </div>
        </div>}
        {!openSeries && !levelMap && <div className="ml-walk-panel">
          {!walkTrial ? <button className="ml-pill" type="button" onClick={() => {stepAudio.y=0;stepAudio.since=0;setWalkTrial(true);}}>Try the staircase</button> : <>
            <button className="ml-pill" type="button" onClick={() => navigate('/')}>Back to home</button>
            <button className="ml-pill" type="button" aria-pressed={stepsOn} onClick={() => void toggleSteps()}>{stepsOn ? 'Turn footsteps off' : 'Turn footsteps on'}</button>
            <span className="ml-walk-hint"><span className="ml-walk-hint--wheel">Scroll up to climb</span><span className="ml-walk-hint--touch">Drag down to climb</span></span>
          </>}
        </div>}
      <div className="ml-hall" key={activeLibraryLevel} >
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
      {levelMap && <div className="ml-overlay" onClick={(event) => { if (event.currentTarget === event.target) setLevelMap(false); }}><section className="ml-panel" role="dialog" aria-label="Choose a reading level"><button type="button" autoFocus className="ml-pill ml-close" onClick={() => setLevelMap(false)} aria-label="Close levels">×</button><h2>Choose a landing</h2><div className="ml-mapgrid">{libraryLandings.map((level, i) => <button type="button" className="ml-pill" aria-current={i === landing} key={level} onClick={() => { setLevelMap(false); goToLanding(i); }}>{level}</button>)}</div></section></div>}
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
