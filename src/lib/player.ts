// Player adapter interface: YouTube legacy playback and Mux.
//
// Mux public playback is intentionally opt-in. A protected asset must obtain
// short-lived playback credentials from the server before loading any media.
import { supabase } from '@/lib/supabase';

export type MuxPolicy = 'signed' | 'public';
export type PlayerSource =
  | { kind: 'youtube'; youtubeId: string }
  | { kind: 'mux'; playbackId: string; policy: MuxPolicy }
  | { kind: 'none' };

export type PlayerSourceVideo = {
  youtube_id: string | null;
  mux_playback_id?: string | null;
  tags?: string[] | null;
};

function metadata(video: PlayerSourceVideo, key: string): string {
  const tag = (video.tags || []).find((item) => item.trim().toLowerCase().startsWith(key + ':'));
  return tag?.slice(tag.indexOf(':') + 1).trim() || '';
}

export function validMuxPlaybackId(value: string): boolean {
  return /^[a-zA-Z0-9_-]{12,128}$/.test(value.trim());
}

export function sourceForVideo(video: PlayerSourceVideo): PlayerSource {
  const muxId = video.mux_playback_id || metadata(video, 'mux-playback-id');
  if (muxId) {
    if (!validMuxPlaybackId(muxId)) return { kind: 'none' };
    return { kind: 'mux', playbackId: muxId.trim(), policy: metadata(video, 'mux-policy') === 'public' ? 'public' : 'signed' };
  }
  if (video.youtube_id && /^[a-zA-Z0-9_-]{11}$/.test(video.youtube_id)) return { kind: 'youtube', youtubeId: video.youtube_id };
  return { kind: 'none' };
}

export interface PlayerAdapter {
  mount(container: HTMLElement): void;
  destroy(): void;
}

class YouTubeAdapter implements PlayerAdapter {
  private iframe: HTMLIFrameElement | null = null;
  constructor(private source: { kind: 'youtube'; youtubeId: string }, private title: string) {}

  mount(container: HTMLElement) {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(this.source.youtubeId)}?rel=0&autoplay=0&modestbranding=1&playsinline=1`;
    iframe.title = this.title;
    iframe.className = 'h-full w-full';
    iframe.allow = 'encrypted-media; picture-in-picture';
    iframe.allowFullscreen = true;
    this.iframe = iframe;
    container.appendChild(iframe);
  }

  destroy() {
    this.iframe?.remove();
    this.iframe = null;
  }
}

type MuxTokens = { playback: string; thumbnail: string; storyboard: string };
class MuxAdapter implements PlayerAdapter {
  private element: HTMLElement | null = null;
  private panel: HTMLDivElement | null = null;
  private destroyed = false;
  constructor(
    private source: Extract<PlayerSource, { kind: 'mux' }>,
    private options: { title: string; videoId: string; poster?: string | null }
  ) {}

  mount(container: HTMLElement) {
    this.destroyed = false;
    const panel = document.createElement('div');
    panel.className = 'flex h-full w-full flex-col items-center justify-center gap-3 bg-[#101828] px-5 text-center text-slate-300';
    panel.setAttribute('role', 'status');
    panel.textContent = 'Preparing your video…';
    this.panel = panel;
    container.appendChild(panel);
    void this.load(container);
  }

  private async load(container: HTMLElement) {
    try {
      let tokens: MuxTokens | undefined;
      if (this.source.policy === 'signed') {
        const { data: session } = await supabase.auth.getSession();
        if (!session.session) throw new Error('Please sign in to watch this protected video.');
        const { data, error } = await supabase.functions.invoke('cinema-playback', { body: { videoId: this.options.videoId } });
        if (error || !data || data.playbackId !== this.source.playbackId || !data.tokens ||
            !['playback', 'thumbnail', 'storyboard'].every((key) => typeof data.tokens[key] === 'string' && data.tokens[key].length > 0)) {
          throw new Error('This protected video is not available to your account right now.');
        }
        tokens = data.tokens as MuxTokens;
      }

      await import('@mux/mux-player');
      if (this.destroyed) return;
      const player = document.createElement('mux-player') as HTMLElement & { tokens?: MuxTokens };
      player.className = 'block h-full w-full';
      player.setAttribute('title', this.options.title);
      player.setAttribute('video-title', this.options.title);
      player.setAttribute('stream-type', 'on-demand');
      player.setAttribute('preload', 'metadata');
      // Turn off both tracking and cookies for this children's cinema.
      // Do NOT set an environment key, viewer ID, or viewer metadata.
      player.setAttribute('disable-tracking', '');
      player.setAttribute('disable-cookies', '');
      if (this.options.poster) player.setAttribute('poster', this.options.poster);
      if (tokens) player.tokens = tokens;
      // Set playback-id last, after privacy and authorization options.
      player.setAttribute('playback-id', this.source.playbackId);
      this.panel?.remove();
      this.panel = null;
      this.element = player;
      container.appendChild(player);
    } catch (error) {
      if (!this.destroyed && this.panel) {
        this.panel.textContent = error instanceof Error ? error.message : 'This video could not be loaded. Please try again.';
      }
    }
  }

  destroy() {
    this.destroyed = true;
    this.panel?.remove();
    this.panel = null;
    this.element?.remove();
    this.element = null;
  }
}

class EmptyAdapter implements PlayerAdapter {
  mount() {}
  destroy() {}
}

export function createPlayer(source: PlayerSource, opts: { title: string; videoId: string; poster?: string | null }): PlayerAdapter {
  switch (source.kind) {
    case 'youtube':
      return new YouTubeAdapter(source, opts.title);
    case 'mux':
      return new MuxAdapter(source, opts);
    default:
      return new EmptyAdapter();
  }
}
