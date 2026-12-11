export type MediaCategory =
  | 'movies'
  | 'short-films'
  | 'podcasts'
  | 'interviews'
  | 'upcoming'
  | 'trending'
  | 'thrillers'
  | 'comedy';

export type UpcomingFilterCategory =
  | 'movies'
  | 'short-films'
  | 'podcasts'
  | 'interviews';

export type MediaFormat =
  | 'Web Series'
  | 'Movie'
  | 'Short Film'
  | 'Podcast'
  | 'Interview';

export type PosterMotif =
  | 'howrah'
  | 'rain-moon'
  | 'reel'
  | 'bhaar'
  | 'envelope'
  | 'gramophone'
  | 'compass'
  | 'spotlight'
  | 'train'
  | 'marigold'
  | 'mic'
  | 'studio';

export interface CastMember {
  name: string;
  role: string;
  initials: string;
}

export interface Episode {
  number: number;
  title: string;
  bengaliTitle: string;
  duration: string;
  summary: string;
}

export interface TrailerCue {
  start: number;
  end: number;
  sceneLabel: string;
  bengaliLine: string;
  englishLine: string;
}

export interface ArtDirection {
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
  accentHex: string;
  motif: PosterMotif;
  tagline: string;
}

export interface MediaItem {
  id: string;
  title: string;
  bengaliTitle: string;
  format: MediaFormat;
  categories: MediaCategory[];
  featuredHero?: boolean;
  status?: 'Upcoming' | 'Released';
  releaseDate?: string;
  promoUrl?: string;
  upcomingType?: UpcomingFilterCategory;
  year: number;
  duration: string;
  durationMinutes: number;
  ageRating: string;
  rating: number;
  genres: string[];
  director: string;
  audioLanguages: string;
  synopsis: string;
  cast: CastMember[];
  episodes?: Episode[];
  posterImage?: string;
  backdropImage?: string;
  videoUrl?: string;
  artDirection: ArtDirection;
  trailerDuration: number;
  trailerCues: TrailerCue[];
}
