import type {
  CastMember,
  MediaCategory,
  MediaFormat,
  MediaItem,
  PosterMotif,
} from '../types/media';
import { normalizeYouTubeEmbedUrl, sanitizeHttpUrl } from './youtube';

/**
 * Production Google Sheet CSV URLs (Primary + Fallback).
 * Automatically loaded on every device and APK installation with zero manual setup.
 * Note: You can also override these via VITE_GOOGLE_SHEET_CSV_URL and
 * VITE_GOOGLE_SHEET_FALLBACK_CSV_URL environment variables.
 */
export const PRODUCTION_GOOGLE_SHEET_PRIMARY_URL: string =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_GOOGLE_SHEET_CSV_URL === 'string' &&
    import.meta.env.VITE_GOOGLE_SHEET_CSV_URL.trim()) ||
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vRTeLssU_7Qt8N9vP2XGvxQIE0G3R3mjbsAZpfUXJFMFeC5kPMo5FtYg1U9gg0a9uPTmw9B0QyZuHjc/pub?gid=0&single=true&output=csv';

export const PRODUCTION_GOOGLE_SHEET_FALLBACK_URL: string =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_GOOGLE_SHEET_FALLBACK_CSV_URL === 'string' &&
    import.meta.env.VITE_GOOGLE_SHEET_FALLBACK_CSV_URL.trim()) ||
  '';

/**
 * Bundled snapshot of the user's Google Sheet CSV stored in /public/assets/aistudio/
 * so the catalog loads reliably on every device even offline or before a remote URL is set.
 */
export const BUNDLED_SHEET_CSV_PATH =
  '/assets/aistudio/chhabighor_spreadsheet_dc3437de';

export const CSV_TEMPLATE_HEADER =
  'Title,Category,PosterURL,VideoURL,Duration,Genre,Synopsis,Casting,Status,Release_Date,Promo_URL';

export const EXPECTED_SHEET_HEADERS = [
  'Title',
  'Category',
  'PosterURL',
  'VideoURL',
  'Duration',
  'Genre',
  'Synopsis',
  'Casting',
  'Status',
  'Release_Date',
  'Promo_URL',
] as const;

export interface SheetCatalogLoadResult {
  status: 'loaded' | 'empty' | 'error';
  items: MediaItem[];
  detectedHeaders: string[];
  source: 'remote' | 'bundled' | 'none';
  sourceUrl?: string;
  message?: string;
}

const FALLBACK_PALETTES: Array<{
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
  motif: PosterMotif;
}> = [
  { gradientFrom: '#1e140a', gradientVia: '#120f0c', gradientTo: '#090909', motif: 'howrah' },
  { gradientFrom: '#0e191e', gradientVia: '#0b1114', gradientTo: '#090909', motif: 'compass' },
  { gradientFrom: '#211214', gradientVia: '#130c0d', gradientTo: '#090808', motif: 'rain-moon' },
  { gradientFrom: '#22180c', gradientVia: '#14100b', gradientTo: '#0a0908', motif: 'reel' },
  { gradientFrom: '#1f150f', gradientVia: '#130e0b', gradientTo: '#090808', motif: 'gramophone' },
  { gradientFrom: '#1a1510', gradientVia: '#110f0c', gradientTo: '#090909', motif: 'train' },
];

/**
 * Converts a standard public Google Sheets link into a direct CSV export URL
 * if an /edit or /view link is provided instead of a ?output=csv link.
 */
export function normalizeGoogleSheetCsvUrl(rawInput: string): string | null {
  const safe = sanitizeHttpUrl(rawInput);
  if (!safe) return null;

  let parsed: URL;
  try {
    parsed = new URL(safe);
  } catch {
    return null;
  }

  if (parsed.hostname.toLowerCase() === 'docs.google.com') {
    if (parsed.pathname.includes('/pub')) {
      parsed.searchParams.set('output', 'csv');
      return parsed.toString();
    }

    const match = parsed.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (match?.[1]) {
      const sheetId = match[1];
      const gid =
        parsed.searchParams.get('gid') ||
        (parsed.hash.match(/gid=(\d+)/)?.[1] ?? null);
      const exportUrl = new URL(
        `https://docs.google.com/spreadsheets/d/${sheetId}/export`
      );
      exportUrl.searchParams.set('format', 'csv');
      if (gid) {
        exportUrl.searchParams.set('gid', gid);
      }
      return exportUrl.toString();
    }
  }

  return parsed.toString();
}

/**
 * Normalizes Google Drive share links (file/d/<ID>, open?id=<ID>, uc?id=<ID>, thumbnail?id=<ID>)
 * into direct thumbnail URLs so posters render reliably across browsers and WebViews.
 */
function normalizePosterUrl(rawUrl?: string | null): string | undefined {
  const safe = sanitizeHttpUrl(rawUrl);
  if (!safe) return undefined;

  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.toLowerCase();
    if (host === 'drive.google.com' || host === 'docs.google.com') {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const id =
        fileMatch?.[1] ||
        parsed.searchParams.get('id');
      if (id) {
        return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1000`;
      }
    }
  } catch {
    return safe;
  }

  return safe;
}

/**
 * RFC-4180 compliant CSV parser supporting quoted fields, embedded commas,
 * escaped quotes, and multiline cells.
 */
export function parseCsv(text: string): string[][] {
  const cleaned = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      if (row.some((value) => value.length > 0)) {
        rows.push(row);
      }
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      if (row.some((value) => value.length > 0)) {
        rows.push(row);
      }
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((value) => value.length > 0)) {
    rows.push(row);
  }

  return rows;
}

function normalizeHeaderKey(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function parseCategories(
  rawCategory: string,
  rawGenre: string,
  rawStatus: string
): {
  categories: MediaCategory[];
  isUpcoming: boolean;
  upcomingType: 'movies' | 'short-films' | 'podcasts' | 'interviews';
} {
  const categoryTokens = rawCategory
    .toLowerCase()
    .split(/[,|/]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const allTokens = `${rawCategory},${rawGenre}`
    .toLowerCase()
    .split(/[,|/]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const statusLower = rawStatus.toLowerCase();
  const isUpcoming =
    statusLower.includes('upcoming') ||
    statusLower.includes('coming') ||
    categoryTokens.some((t) => t.includes('upcoming') || t.includes('coming'));

  const mapped = new Set<MediaCategory>();

  for (const token of allTokens) {
    if (
      token.includes('podcast') ||
      token.includes('audio show') ||
      token.includes('adda')
    ) {
      mapped.add('podcasts');
    }
    if (
      token.includes('interview') ||
      token.includes('talk show') ||
      token.includes('roundtable') ||
      token.includes('conversation')
    ) {
      mapped.add('interviews');
    }
    if (token.includes('short')) {
      mapped.add('short-films');
    }
    if (
      token.includes('movie') ||
      token.includes('feature') ||
      token.includes('cinema') ||
      token.includes('series') ||
      token === 'film' ||
      token === 'films'
    ) {
      mapped.add('movies');
    }
    if (
      token.includes('trend') ||
      token.includes('popular') ||
      token.includes('featured') ||
      token.includes('hero')
    ) {
      mapped.add('trending');
    }
    if (
      token.includes('thrill') ||
      token.includes('crime') ||
      token.includes('mystery') ||
      token.includes('noir') ||
      token.includes('suspense') ||
      token.includes('detective')
    ) {
      mapped.add('thrillers');
    }
    if (
      token.includes('comed') ||
      token.includes('humor') ||
      token.includes('sitcom') ||
      token.includes('rom-com') ||
      token.includes('family')
    ) {
      mapped.add('comedy');
    }
  }

  if (isUpcoming) {
    mapped.add('upcoming');
  }

  let upcomingType: 'movies' | 'short-films' | 'podcasts' | 'interviews' =
    'movies';
  if (mapped.has('podcasts')) {
    upcomingType = 'podcasts';
  } else if (mapped.has('interviews')) {
    upcomingType = 'interviews';
  } else if (mapped.has('short-films')) {
    upcomingType = 'short-films';
  } else {
    upcomingType = 'movies';
  }

  if (
    !mapped.has('movies') &&
    !mapped.has('short-films') &&
    !mapped.has('podcasts') &&
    !mapped.has('interviews')
  ) {
    mapped.add('movies');
  }

  return {
    categories: Array.from(mapped),
    isUpcoming,
    upcomingType,
  };
}

function inferFormat(
  duration: string,
  categories: MediaCategory[],
  rawFormat?: string
): MediaFormat {
  const lowerFormat = (rawFormat || '').toLowerCase();
  if (lowerFormat.includes('podcast')) {
    return 'Podcast';
  }
  if (lowerFormat.includes('interview') || lowerFormat.includes('talk')) {
    return 'Interview';
  }
  if (lowerFormat.includes('series') || lowerFormat.includes('episode')) {
    return 'Web Series';
  }
  if (lowerFormat.includes('short')) {
    return 'Short Film';
  }
  if (lowerFormat.includes('movie') || lowerFormat.includes('film')) {
    return 'Movie';
  }
  if (categories.includes('podcasts')) {
    return 'Podcast';
  }
  if (categories.includes('interviews')) {
    return 'Interview';
  }
  if (categories.includes('short-films')) {
    return 'Short Film';
  }
  if (/episode|ep\b|season/i.test(duration)) {
    return 'Web Series';
  }
  return 'Movie';
}

function formatDurationLabel(rawDuration: string): string {
  const trimmed = rawDuration.trim();
  if (!trimmed) return '1h 45m';

  // Format numeric mm.ss or mm:ss values cleanly (e.g. "21.39" -> "21m 39s")
  const dotMatch = trimmed.match(/^(\d{1,3})[.:](\d{2})$/);
  if (dotMatch) {
    const mins = parseInt(dotMatch[1], 10);
    const secs = parseInt(dotMatch[2], 10);
    if (secs < 60) {
      return `${mins}m ${secs.toString().padStart(2, '0')}s`;
    }
  }

  return trimmed;
}

function parseDurationMinutes(duration: string): number {
  const hoursMatch = duration.match(/(\d+)\s*h/i);
  const minsMatch = duration.match(/(\d+)\s*m/i);
  const hours = hoursMatch ? parseInt(hoursMatch[1], 10) : 0;
  const mins = minsMatch ? parseInt(minsMatch[1], 10) : 0;
  const total = hours * 60 + mins;
  if (total > 0) return total;
  const plainNumber = parseInt(duration, 10);
  return Number.isFinite(plainNumber) && plainNumber > 0 ? plainNumber : 90;
}

function buildInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function parseCastList(rawCast: string): CastMember[] {
  const entries = rawCast
    .split(/[,;|]/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (entries.length === 0) {
    return [
      { name: 'Chhobighor Ensemble', role: 'Featured Cast', initials: 'CE' },
    ];
  }

  return entries.map((entry) => {
    const parenMatch = entry.match(/^(.+?)\s*\((.+?)\)$/);
    if (parenMatch) {
      const name = parenMatch[1].trim();
      const role = parenMatch[2].trim();
      return { name, role, initials: buildInitials(name) };
    }
    const asMatch = entry.match(/^(.+?)\s+as\s+(.+)$/i);
    if (asMatch) {
      const name = asMatch[1].trim();
      const role = asMatch[2].trim();
      return { name, role, initials: buildInitials(name) };
    }
    return {
      name: entry,
      role: 'Cast',
      initials: buildInitials(entry),
    };
  });
}

function slugify(value: string, index: number): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug ? `sheet-${slug}-${index}` : `sheet-title-${index}`;
}

export function parseCsvCatalogWithHeaders(csvText: string): {
  status: 'loaded' | 'empty' | 'error';
  items: MediaItem[];
  detectedHeaders: string[];
  message?: string;
} {
  const parsedRows = parseCsv(csvText);
  if (parsedRows.length === 0) {
    return {
      status: 'empty',
      items: [],
      detectedHeaders: [],
      message: 'The Google Sheet CSV is completely empty (no Row 1 headings detected).',
    };
  }

  const detectedHeaders = parsedRows[0]
    .map((header) => header.trim())
    .filter((header) => header.length > 0);

  const headerMap = new Map<string, number>();
  parsedRows[0].forEach((header, index) => {
    const key = normalizeHeaderKey(header);
    if (key) {
      headerMap.set(key, index);
    }
  });

  const getCell = (row: string[], ...keys: string[]): string => {
    for (const key of keys) {
      const idx = headerMap.get(key);
      if (idx !== undefined && row[idx] !== undefined) {
        return row[idx].trim();
      }
    }
    return '';
  };

  if (!headerMap.has('title')) {
    return {
      status: 'error',
      items: [],
      detectedHeaders,
      message:
        'Missing required "Title" column in Row 1. Please verify your sheet heading names below.',
    };
  }

  if (parsedRows.length < 2) {
    return {
      status: 'empty',
      items: [],
      detectedHeaders,
      message:
        'Row 1 headings were detected, but no movie/video rows exist yet below the header row.',
    };
  }

  const items: MediaItem[] = [];

  for (let i = 1; i < parsedRows.length; i += 1) {
    const row = parsedRows[i];
    const title = getCell(row, 'title');
    if (!title) continue;

    const categoryRaw = getCell(row, 'category', 'categories');
    const statusRaw = getCell(row, 'status', 'releasestatus');
    const releaseDateRaw = getCell(
      row,
      'releasedate',
      'release',
      'premieredate',
      'launchdate'
    );
    const posterUrl = normalizePosterUrl(
      getCell(
        row,
        'posterurl',
        'posterlink',
        'poster',
        'thumbnailurl',
        'thumbnail',
        'imageurl',
        'imagelink',
        'image',
        'coverurl',
        'cover'
      )
    );
    const videoUrl = normalizeYouTubeEmbedUrl(
      getCell(
        row,
        'videourl',
        'videolink',
        'video',
        'link',
        'youtubeurl',
        'youtubelink',
        'streamurl',
        'streamlink'
      )
    );
    const explicitPromoUrl = normalizeYouTubeEmbedUrl(
      getCell(
        row,
        'promourl',
        'promolink',
        'promo',
        'trailerurl',
        'trailerlink',
        'teaserurl',
        'teaserlink'
      )
    );
    const promoUrl = explicitPromoUrl || videoUrl;

    const duration = formatDurationLabel(getCell(row, 'duration', 'runtime'));
    const genreRaw = getCell(row, 'genre', 'genres') || 'Bengali Cinema';
    const synopsis =
      getCell(row, 'synopsis', 'description', 'plot') ||
      `Stream ${title} on Chhobighor.`;
    const castRaw = getCell(
      row,
      'casting',
      'cast',
      'actors',
      'starring',
      'guests',
      'host'
    );

    const bengaliTitle = getCell(row, 'bengalititle', 'subtitle') || title;
    const director =
      getCell(row, 'director', 'host', 'creator') || 'Chhobighor Originals';
    const yearRaw = parseInt(getCell(row, 'year'), 10);
    const year = Number.isFinite(yearRaw) && yearRaw > 1950 ? yearRaw : 2026;
    const ratingRaw = parseFloat(getCell(row, 'rating'));
    const rating =
      Number.isFinite(ratingRaw) && ratingRaw > 0 && ratingRaw <= 10
        ? ratingRaw
        : 8.6;
    const formatRaw = getCell(row, 'format', 'type');

    const { categories, isUpcoming, upcomingType } = parseCategories(
      categoryRaw,
      genreRaw,
      statusRaw
    );
    const genres = genreRaw
      .split(/[,|/]/)
      .map((g) => g.trim())
      .filter(Boolean);

    const palette = FALLBACK_PALETTES[items.length % FALLBACK_PALETTES.length];
    const format = inferFormat(duration, categories, formatRaw);
    const motif: PosterMotif =
      format === 'Podcast'
        ? 'mic'
        : format === 'Interview'
          ? 'studio'
          : palette.motif;

    items.push({
      id: slugify(title, items.length + 1),
      title,
      bengaliTitle,
      format,
      categories,
      featuredHero:
        !isUpcoming && (items.length < 3 || categories.includes('trending')),
      status: isUpcoming ? 'Upcoming' : 'Released',
      releaseDate: releaseDateRaw || undefined,
      promoUrl,
      upcomingType,
      year,
      duration,
      durationMinutes: parseDurationMinutes(duration),
      ageRating:
        categories.includes('short-films') ||
        format === 'Podcast' ||
        format === 'Interview'
          ? 'U'
          : 'U/A 13+',
      rating,
      genres: genres.length > 0 ? genres : ['Bengali Cinema'],
      director,
      audioLanguages: 'Bengali · English Subtitles',
      synopsis,
      cast: parseCastList(castRaw),
      posterImage: posterUrl,
      backdropImage: posterUrl,
      videoUrl: videoUrl || promoUrl,
      artDirection: {
        gradientFrom: palette.gradientFrom,
        gradientVia: palette.gradientVia,
        gradientTo: palette.gradientTo,
        accentHex: '#F5C518',
        motif,
        tagline: synopsis.slice(0, 80),
      },
      trailerDuration: 36,
      trailerCues: [
        {
          start: 0,
          end: 18,
          sceneLabel: isUpcoming
            ? `${title} · Official Promo`
            : `${title} · Preview`,
          bengaliLine: bengaliTitle,
          englishLine: synopsis.slice(0, 120),
        },
        {
          start: 18,
          end: 36,
          sceneLabel: 'Chhobighor',
          bengaliLine: isUpcoming
            ? `${title} — শীঘ্রই আসছে`
            : `${title} — এখন স্ট্রিমিং`,
          englishLine: isUpcoming
            ? releaseDateRaw
              ? `Coming ${releaseDateRaw} on Chhobighor.`
              : `Coming soon on Chhobighor.`
            : `Watch ${title} now on Chhobighor.`,
        },
      ],
    });
  }

  if (items.length === 0) {
    return {
      status: 'empty',
      items: [],
      detectedHeaders,
      message:
        'Row 1 headings were detected, but no rows contained a non-empty "Title" value.',
    };
  }

  let heroCount = 0;
  for (const item of items) {
    if (item.featuredHero && heroCount < 4) {
      heroCount += 1;
    } else {
      item.featuredHero = false;
    }
  }
  if (heroCount === 0 && items[0]) {
    items[0].featuredHero = true;
  }

  return {
    status: 'loaded',
    items,
    detectedHeaders,
  };
}

export function mapCsvRowsToCatalog(csvText: string): MediaItem[] {
  const parsed = parseCsvCatalogWithHeaders(csvText);
  if (parsed.status !== 'loaded') {
    throw new Error(parsed.message || 'No valid rows found in the Google Sheet CSV.');
  }
  return parsed.items;
}

function appendCacheBuster(rawUrl: string): string {
  const sep = rawUrl.includes('?') ? '&' : '?';
  return `${rawUrl}${sep}_ts=${Date.now()}`;
}

async function fetchCsvTextFromEndpoint(
  url: string,
  isRemote: boolean
): Promise<string> {
  const requestUrl = appendCacheBuster(url);
  const response = await fetch(requestUrl, {
    method: 'GET',
    ...(isRemote ? { mode: 'cors' as const } : {}),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Sheet request failed with HTTP ${response.status}.`);
  }

  const text = await response.text();
  const trimmed = text.trim();

  if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) {
    throw new Error(
      'Received an HTML page instead of CSV. Make sure the Google Sheet is published to the web as CSV.'
    );
  }

  return text;
}

/**
 * Fetches the production Google Sheet catalog with no silent demo/sample fallback.
 * Returns status ("loaded" | "empty" | "error") and the exact detected Row 1 headings.
 */
export async function fetchProductionSheetCatalogDetailed(): Promise<SheetCatalogLoadResult> {
  const remoteCandidates = [
    PRODUCTION_GOOGLE_SHEET_PRIMARY_URL,
    PRODUCTION_GOOGLE_SHEET_FALLBACK_URL,
  ]
    .map((u) => normalizeGoogleSheetCsvUrl(u))
    .filter((u): u is string => Boolean(u));

  if (remoteCandidates.length > 0) {
    let lastError = 'Could not load the Google Sheet CSV.';
    let lastHeaders: string[] = [];

    for (const remoteUrl of remoteCandidates) {
      try {
        const csvText = await fetchCsvTextFromEndpoint(remoteUrl, true);
        const parsed = parseCsvCatalogWithHeaders(csvText);
        if (parsed.status === 'loaded') {
          return {
            status: 'loaded',
            items: parsed.items,
            detectedHeaders: parsed.detectedHeaders,
            source: 'remote',
            sourceUrl: remoteUrl,
          };
        }
        // Keep exact remote header/empty/error result instead of silently falling back
        return {
          status: parsed.status,
          items: [],
          detectedHeaders: parsed.detectedHeaders,
          source: 'remote',
          sourceUrl: remoteUrl,
          message: parsed.message,
        };
      } catch (err) {
        lastError =
          err instanceof Error
            ? err.message
            : 'Could not reach the Google Sheet CSV URL.';
      }
    }

    return {
      status: 'error',
      items: [],
      detectedHeaders: lastHeaders,
      source: 'remote',
      message: lastError,
    };
  }

  // No remote URL configured — load the bundled sheet CSV snapshot strictly (no demo fallback)
  try {
    const csvText = await fetchCsvTextFromEndpoint(BUNDLED_SHEET_CSV_PATH, false);
    const parsed = parseCsvCatalogWithHeaders(csvText);
    return {
      status: parsed.status,
      items: parsed.items,
      detectedHeaders: parsed.detectedHeaders,
      source: 'bundled',
      sourceUrl: BUNDLED_SHEET_CSV_PATH,
      message: parsed.message,
    };
  } catch (err) {
    return {
      status: 'error',
      items: [],
      detectedHeaders: [],
      source: 'none',
      message:
        err instanceof Error
          ? err.message
          : 'Failed to load the Google Sheet CSV.',
    };
  }
}

export async function fetchProductionSheetCatalog(): Promise<MediaItem[] | null> {
  const result = await fetchProductionSheetCatalogDetailed();
  return result.status === 'loaded' ? result.items : null;
}
