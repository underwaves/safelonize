export interface ParsedYouTubeTrack {
  videoId: string | null;
  playlistId: string | null;
  thumbnailUrl: string | null;
  watchUrl: string | null;
  isValid: boolean;
}

const VIDEO_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;
const PLAYLIST_ID_REGEX = /^[A-Za-z0-9_-]{10,128}$/;

function isYouTubeHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^www\./, '');
  return (
    lower === 'youtube.com' ||
    lower === 'm.youtube.com' ||
    lower === 'music.youtube.com' ||
    lower === 'youtube-nocookie.com' ||
    lower === 'youtu.be'
  );
}

/**
 * Parse a YouTube URL (watch, youtu.be, shorts, live, embed, music, or playlist)
 * into a sanitized videoId / playlistId pair.
 */
export function parseYouTubeUrl(rawUrl: string): ParsedYouTubeTrack {
  const empty: ParsedYouTubeTrack = {
    videoId: null,
    playlistId: null,
    thumbnailUrl: null,
    watchUrl: null,
    isValid: false,
  };

  const trimmed = rawUrl.trim();
  if (!trimmed) return empty;

  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return empty;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return empty;
  }

  if (!isYouTubeHost(parsed.hostname)) {
    return empty;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const segments = parsed.pathname.split('/').filter(Boolean);

  let videoId: string | null = null;
  if (host === 'youtu.be') {
    const candidate = segments[0] ?? '';
    if (VIDEO_ID_REGEX.test(candidate)) {
      videoId = candidate;
    }
  } else {
    const vParam = parsed.searchParams.get('v') ?? '';
    if (VIDEO_ID_REGEX.test(vParam)) {
      videoId = vParam;
    } else if (
      segments.length >= 2 &&
      (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live') &&
      VIDEO_ID_REGEX.test(segments[1])
    ) {
      videoId = segments[1];
    }
  }

  const listParam = parsed.searchParams.get('list') ?? '';
  const playlistId = PLAYLIST_ID_REGEX.test(listParam) ? listParam : null;

  if (!videoId && !playlistId) {
    return empty;
  }

  const watchUrl = videoId
    ? `https://www.youtube.com/watch?v=${videoId}${playlistId ? `&list=${playlistId}` : ''}`
    : `https://www.youtube.com/playlist?list=${playlistId}`;

  return {
    videoId,
    playlistId,
    thumbnailUrl: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null,
    watchUrl,
    isValid: true,
  };
}

/** Normalize a pasted YouTube link so it always starts with https:// for validation & storage. */
export function normalizeYouTubeInput(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** Fetch public YouTube track title via oEmbed (falls back to null gracefully). */
export async function fetchYouTubeTitle(
  watchUrl: string,
  signal?: AbortSignal
): Promise<string | null> {
  try {
    const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;
    const res = await fetch(endpoint, { signal });
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: unknown };
    return typeof data.title === 'string' && data.title.trim() ? data.title.trim() : null;
  } catch {
    return null;
  }
}

export interface YtPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  isMuted?: () => boolean;
  destroy: () => void;
  loadVideoById?: (videoId: string) => void;
}

export interface YtPlayerOptions {
  height?: string | number;
  width?: string | number;
  videoId?: string;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: (event: { target: YtPlayerInstance }) => void;
    onStateChange?: (event: { data: number; target: YtPlayerInstance }) => void;
    onError?: (event: { data: number }) => void;
  };
}

export interface YtNamespace {
  Player: new (element: HTMLElement | string, options: YtPlayerOptions) => YtPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YtNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YtNamespace> | null = null;

/** Load the official YouTube IFrame Player API script once per page session. */
export function loadYouTubeIframeApi(): Promise<YtNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('YouTube IFrame API requires a browser window'));
  }

  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }

  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YtNamespace>((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (previousReady) previousReady();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        ytApiPromise = null;
        reject(new Error('YouTube IFrame API unavailable'));
      }
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        ytApiPromise = null;
        reject(new Error('Failed to load YouTube IFrame API'));
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}
