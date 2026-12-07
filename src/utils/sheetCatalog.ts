import type {
  CastMember,
  MediaCategory,
  MediaFormat,
  MediaItem,
  PosterMotif,
} from '../types/media';
import { sanitizeHttpUrl } from './youtube';

/**
 * Optional default public Google Sheet CSV URL.
 * You can paste your published Google Sheet CSV URL here or set
 * VITE_GOOGLE_SHEET_CSV_URL in your environment, or configure it in-app.
 */
export const DEFAULT_GOOGLE_SHEET_CSV_URL: string =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.VITE_GOOGLE_SHEET_CSV_URL === 'string' &&
    import.meta.env.VITE_GOOGLE_SHEET_CSV_URL.trim()) ||
  '';

export const SHEET_URL_STORAGE_KEY = 'chhobighor_sheet_csv_url_v1';

export const CSV_TEMPLATE_HEADER =
  'Title,Category,PosterURL,VideoURL,Duration,Genre,Synopsis,Cast';

export const CSV_TEMPLATE_EXAMPLE = `${CSV_TEMPLATE_HEADER}
"Chhayabaji","Trending Now, Thrillers","https://example.com/poster.jpg","https://youtu.be/dQw4w9WgXcQ","2h 12m","Noir Thriller, Mystery","A rain-soaked Kolkata detective thriller.","Abir Chatterjee, Sohini Sarkar, Anirban Bhattacharya"`;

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
 * if the user pastes an /edit or /view link instead of a ?output=csv link.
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
    // Already a published CSV link (e.g. /spreadsheets/d/e/.../pub?output=csv)
    if (parsed.pathname.includes('/pub')) {
      parsed.searchParams.set('output', 'csv');
      return parsed.toString();
    }

    // Standard sheet link (/spreadsheets/d/{SHEET_ID}/edit...)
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
    if (token.includes('trend') || token.includes('popular') || token.includes('featured') || token.includes('hero')) {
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

function inferFormat(duration: string, categories: MediaCategory[], rawFormat?: string): MediaFormat {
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
    return [{ name: 'Chhobighor Ensemble', role: 'Featured Cast', initials: 'CE' }];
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
    throw new Error('The CSV sheet appears to have no movie rows beneath the header.');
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
    const posterUrl = sanitizeHttpUrl(
      getCell(row, 'posterurl', 'poster', 'imageurl', 'thumbnail')
    );
    const videoUrl = sanitizeHttpUrl(
      getCell(row, 'videourl', 'video', 'youtubeurl', 'trailerurl', 'streamurl')
    );
    const duration = getCell(row, 'duration', 'runtime') || '1h 45m';
    const genreRaw = getCell(row, 'genre', 'genres') || 'Bengali Cinema';
    const synopsis =
      getCell(row, 'synopsis', 'description', 'plot') ||
      `Stream ${title} on Chhobighor.`;
    const castRaw = getCell(row, 'cast', 'actors', 'starring');

    // Optional bonus columns if present in the sheet
    const bengaliTitle = getCell(row, 'bengalititle', 'subtitle') || title;
    const director = getCell(row, 'director') || 'Chhobighor Originals';
    const yearRaw = parseInt(getCell(row, 'year'), 10);
    const year = Number.isFinite(yearRaw) && yearRaw > 1950 ? yearRaw : 2026;
    const ratingRaw = parseFloat(getCell(row, 'rating'));
    const rating =
      Number.isFinite(ratingRaw) && ratingRaw > 0 && ratingRaw <= 10
        ? ratingRaw
        : 8.4;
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
          sceneLabel: 'Chhobighor',
          bengaliLine: `${title} — এখন স্ট্রিমিং`,
          englishLine: `Watch ${title} now on Chhobighor.`,
        },
      ],
    });
  }

  if (items.length === 0) {
    throw new Error('No valid movie entries were found in the Google Sheet CSV.');
  }

  // Ensure at most 4 Hero Banner slides so the hero switcher stays crisp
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

export async function fetchGoogleSheetCatalog(rawUrl: string): Promise<{
  normalizedUrl: string;
  items: MediaItem[];
}> {
  const normalizedUrl = normalizeGoogleSheetCsvUrl(rawUrl);
  if (!normalizedUrl) {
    throw new Error('Please enter a valid public https:// Google Sheet CSV URL.');
  }

  const response = await fetch(normalizedUrl, {
    method: 'GET',
    mode: 'cors',
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(
      `Could not load Google Sheet (HTTP ${response.status}). Make sure the sheet is published to the web as CSV or publicly viewable.`
    );
  }

  const text = await response.text();
  const trimmed = text.trim();

  if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) {
    throw new Error(
      'Received an HTML page instead of CSV. Use "File → Share → Publish to web → CSV" in Google Sheets.'
    );
  }

  const items = mapCsvRowsToCatalog(text);
  return { normalizedUrl, items };
}
