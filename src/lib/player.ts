// Player adapter interface. YouTube works today; Mux signed playback is
// intentionally left as a placeholder until the secure server integration lands.

export type PlayerSource =
  | { kind: 'youtube'; youtubeId: string }
  | { kind: 'mux'; playbackId: string }
  | { kind: 'none' };

export type PlayerSourceVideo = {
  youtube_id: string | null;
  mux_playback_id?: string | null;
};

export function sourceForVideo(video: PlayerSourceVideo): PlayerSource {
  if (video.mux_playback_id) return { kind: 'mux', playbackId: video.mux_playback_id };
  if (video.youtube_id) return { kind: 'youtube', youtubeId: video.youtube_id };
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
    // youtube-nocookie + no autoplay: no sound starts on its own, nothing is downloaded
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(this.source.youtubeId)}?rel=0&autoplay=0&modestbranding=1&playsinline=1`;
    iframe.title = this.title;
    iframe.className = 'h-full w-full';
    iframe.allow = 'encrypted-media; picture-in-picture';
    iframe.allowFullScreen = true;
    this.iframe = iframe;
    container.appendChild(iframe);
  }

  destroy() {
    this.iframe?.remove();
    this.iframe = null;
  }
}

class MuxAdapter implements PlayerAdapter {
  private panel: HTMLDivElement | null = null;
  constructor(private title: string) {}

  mount(container: HTMLElement) {
    const panel = document.createElement('div');
    panel.className = 'flex h-full w-full flex-col items-center justify-center gap-3 bg-[#101828] text-center text-slate-300';
    panel.innerHTML = `
      <p style="font-weight:700;color:#e2e8f0">${escapeHtml(this.title)}</p>
      <p style="font-size:0.875rem;max-width:24rem;line-height:1.6">Secure playback for this title arrives with our next update.</p>`;
    this.panel = panel;
    container.appendChild(panel);
  }

  destroy() {
    this.panel?.remove();
    this.panel = null;
  }
}

class EmptyAdapter implements PlayerAdapter {
  mount() {}
  destroy() {}
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] ?? ch));
}

export function createPlayer(source: PlayerSource, opts: { title: string }): PlayerAdapter {
  switch (source.kind) {
    case 'youtube':
      return new YouTubeAdapter(source, opts.title);
    case 'mux':
      return new MuxAdapter(opts.title);
    default:
      return new EmptyAdapter();
  }
}
