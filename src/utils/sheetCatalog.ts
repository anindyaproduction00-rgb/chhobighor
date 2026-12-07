import type {
  CastMember,
  MediaCategory,
  MediaFormat,
  MediaItem,
  PosterMotif,
} from '../types/media';
import { sanitizeHttpUrl } from './youtube';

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
  '';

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
  'Title,Category,PosterURL,VideoURL,Duration,Genre,Synopsis,Cast';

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
 * Normalizes Google Drive file links to direct lh3 image URLs when needed.
 */
function normalizePosterUrl(rawUrl?: string | null): string | undefined {
  const safe = sanitizeHttpUrl(rawUrl);
  if (!safe) return undefined;

  try {
    const parsed = new URL(safe);
    if (parsed.hostname.toLowerCase() === 'drive.google.com') {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const id = fileMatch?.[1] || parsed.searchParams.get('id');
      if (id) {
        return `https://lh3.googleusercontent.com/d/${id}`;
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

function parseCategories(rawCategory: string, rawGenre: string): MediaCategory[] {
  const tokens = `${rawCategory},${rawGenre}`
    .toLowerCase()
    .split(/[,|/]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const mapped = new Set<MediaCategory>();

  for (const token of tokens) {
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
    if (token.includes('short')) {
      mapped.add('short-films');
    }
  }

  if (mapped.size === 0) {
    mapped.add('trending');
  }

  return Array.from(mapped);
}

function inferFormat(
  duration: string,
  categories: MediaCategory[],
  rawFormat?: string
): MediaFormat {
  const lowerFormat = (rawFormat || '').toLowerCase();
  if (lowerFormat.includes('series') || lowerFormat.includes('episode')) {
    return 'Web Series';
  }
  if (lowerFormat.includes('short')) {
    return 'Short Film';
  }
  if (lowerFormat.includes('movie') || lowerFormat.includes('film')) {
    return 'Movie';
  }
  if (/episode|ep\b|season/i.test(duration)) {
    return 'Web Series';
  }
  if (categories.includes('short-films')) {
    return 'Short Film';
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
      { name: 'chhobighor Ensemble', role: 'Featured Cast', initials: 'CE' },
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

export function mapCsvRowsToCatalog(csvText: string): MediaItem[] {
  const parsedRows = parseCsv(csvText);
  if (parsedRows.length < 2) {
    throw new Error(
      'The CSV sheet appears to have no movie rows beneath the header.'
    );
  }

  const headerMap = new Map<string, number>();
  parsedRows[0].forEach((header, index) => {
    headerMap.set(normalizeHeaderKey(header), index);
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
    throw new Error(
      'Missing required "Title" column. Expected columns: Title, Category, PosterURL, VideoURL, Duration, Genre, Synopsis, Cast.'
    );
  }

  const items: MediaItem[] = [];

  for (let i = 1; i < parsedRows.length; i += 1) {
    const row = parsedRows[i];
    const title = getCell(row, 'title');
    if (!title) continue;

    const categoryRaw = getCell(row, 'category', 'categories');
    const posterUrl = normalizePosterUrl(
      getCell(row, 'posterurl', 'poster', 'imageurl', 'thumbnail')
    );
    const videoUrl = sanitizeHttpUrl(
      getCell(row, 'videourl', 'video', 'youtubeurl', 'trailerurl', 'streamurl')
    );
    const duration = formatDurationLabel(getCell(row, 'duration', 'runtime'));
    const genreRaw = getCell(row, 'genre', 'genres') || 'Bengali Cinema';
    const synopsis =
      getCell(row, 'synopsis', 'description', 'plot') ||
      `Stream ${title} on chhobighor.`;
    const castRaw = getCell(row, 'cast', 'actors', 'starring');

    const bengaliTitle = getCell(row, 'bengalititle', 'subtitle') || title;
    const director = getCell(row, 'director') || 'chhobighor Originals';
    const yearRaw = parseInt(getCell(row, 'year'), 10);
    const year = Number.isFinite(yearRaw) && yearRaw > 1950 ? yearRaw : 2026;
    const ratingRaw = parseFloat(getCell(row, 'rating'));
    const rating =
      Number.isFinite(ratingRaw) && ratingRaw > 0 && ratingRaw <= 10
        ? ratingRaw
        : 8.6;
    const formatRaw = getCell(row, 'format', 'type');

    const categories = parseCategories(categoryRaw, genreRaw);
    const genres = genreRaw
      .split(/[,|/]/)
      .map((g) => g.trim())
      .filter(Boolean);

    const palette = FALLBACK_PALETTES[items.length % FALLBACK_PALETTES.length];
    const format = inferFormat(duration, categories, formatRaw);

    items.push({
      id: slugify(title, items.length + 1),
      title,
      bengaliTitle,
      format,
      categories,
      featuredHero: items.length < 3 || categories.includes('trending'),
      year,
      duration,
      durationMinutes: parseDurationMinutes(duration),
      ageRating: categories.includes('short-films') ? 'U' : 'U/A 13+',
      rating,
      genres: genres.length > 0 ? genres : ['Bengali Cinema'],
      director,
      audioLanguages: 'Bengali · English Subtitles',
      synopsis,
      cast: parseCastList(castRaw),
      posterImage: posterUrl,
      backdropImage: posterUrl,
      videoUrl,
      artDirection: {
        gradientFrom: palette.gradientFrom,
        gradientVia: palette.gradientVia,
        gradientTo: palette.gradientTo,
        accentHex: '#F5C518',
        motif: palette.motif,
        tagline: synopsis.slice(0, 80),
      },
      trailerDuration: 36,
      trailerCues: [
        {
          start: 0,
          end: 18,
          sceneLabel: `${title} · Preview`,
          bengaliLine: bengaliTitle,
          englishLine: synopsis.slice(0, 120),
        },
        {
          start: 18,
          end: 36,
          sceneLabel: 'chhobighor',
          bengaliLine: `${title} — এখন স্ট্রিমিং`,
          englishLine: `Watch ${title} now on chhobighor.`,
        },
      ],
    });
  }

  if (items.length === 0) {
    throw new Error('No valid movie entries were found in the Google Sheet CSV.');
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

  return items;
}

async function fetchCsvFromEndpoint(url: string, isRemote: boolean): Promise<MediaItem[]> {
  const response = await fetch(url, {
    method: 'GET',
    ...(isRemote ? { mode: 'cors' as const } : {}),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const text = await response.text();
  const trimmed = text.trim();

  if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) {
    throw new Error('Received HTML instead of CSV');
  }

  return mapCsvRowsToCatalog(text);
}

/**
 * Fetches the production catalog automatically in priority order:
 * 1. Primary hardcoded/env Google Sheet CSV URL (if configured)
 * 2. Fallback hardcoded/env Google Sheet CSV URL (if configured)
 * 3. Bundled snapshot of the user's Google Sheet CSV
 */
export async function fetchProductionSheetCatalog(): Promise<MediaItem[] | null> {
  const remoteCandidates = [
    PRODUCTION_GOOGLE_SHEET_PRIMARY_URL,
    PRODUCTION_GOOGLE_SHEET_FALLBACK_URL,
  ]
    .map((u) => normalizeGoogleSheetCsvUrl(u))
    .filter((u): u is string => Boolean(u));

  for (const remoteUrl of remoteCandidates) {
    try {
      const items = await fetchCsvFromEndpoint(remoteUrl, true);
      if (items.length > 0) return items;
    } catch {
      // Try next fallback URL
    }
  }

  try {
    const bundledItems = await fetchCsvFromEndpoint(BUNDLED_SHEET_CSV_PATH, false);
    if (bundledItems.length > 0) return bundledItems;
  } catch {
    // Fall back to built-in sample catalog in App.tsx
  }

  return null;
}
