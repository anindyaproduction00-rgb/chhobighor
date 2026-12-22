const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts a validated 11-character YouTube video ID from standard, short,
 * mobile, shorts, embed, live, or unlisted YouTube URLs.
 */
export function extractYouTubeVideoId(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  let candidate: string | null = null;

  if (host === 'youtu.be') {
    candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
  } else if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtube-nocookie.com'
  ) {
    const vParam = parsed.searchParams.get('v');
    if (vParam) {
      candidate = vParam;
    } else {
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (
        segments.length >= 2 &&
        (segments[0] === 'embed' ||
          segments[0] === 'shorts' ||
          segments[0] === 'live' ||
          segments[0] === 'v')
      ) {
        candidate = segments[1];
      }
    }
  }

  return candidate && YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
}

/**
 * Builds an inline YouTube embed URL suitable for public and unlisted videos.
 * Keeps standard YouTube controls and watermark visible while enforcing
 * rel=0 (same-channel related videos) and iv_load_policy=3 (hide annotations).
 */
export function buildYouTubeEmbedUrl(
  videoId: string,
  options: { autoPlay?: boolean; mute?: boolean; start?: string | null } = {}
): string {
  const params = new URLSearchParams({
    controls: '1',
    rel: '0',
    iv_load_policy: '3',
    playsinline: '1',
    fs: '1',
  });

  if (options.autoPlay) {
    params.set('autoplay', '1');
  }

  if (options.mute) {
    params.set('mute', '1');
  }

  if (options.start && /^\d+$/.test(options.start.trim())) {
    params.set('start', options.start.trim());
  }

  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

/**
 * Ensures any YouTube URL loaded from the Google Sheet becomes a clean embed URL
 * with controls=1, fs=1, rel=0, iv_load_policy=3, and playsinline=1.
 * Non-YouTube HTTP(S) URLs (such as direct MP4/WebM streams) pass through unchanged.
 */
export function normalizeYouTubeEmbedUrl(
  rawUrl?: string | null
): string | undefined {
  const safe = sanitizeHttpUrl(rawUrl);
  if (!safe) return undefined;

  const videoId = extractYouTubeVideoId(safe);
  if (!videoId) {
    return safe;
  }

  let start: string | null = null;
  try {
    const parsed = new URL(safe);
    start = parsed.searchParams.get('start') || parsed.searchParams.get('t');
    if (start) {
      const numericMatch = start.match(/^\d+/);
      start = numericMatch ? numericMatch[0] : null;
    }
  } catch {
    start = null;
  }

  return buildYouTubeEmbedUrl(videoId, { autoPlay: false, start });
}

/**
 * Validates that a URL uses an explicit safe http(s) scheme.
 */
export function sanitizeHttpUrl(rawUrl?: string | null): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function isDirectVideoUrl(rawUrl?: string | null): boolean {
  const safe = sanitizeHttpUrl(rawUrl);
  if (!safe) return false;
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(safe);
}
