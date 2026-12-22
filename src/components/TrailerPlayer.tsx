import { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Episode, MediaItem } from '../types/media';
import {
  buildYouTubeEmbedUrl,
  extractYouTubeVideoId,
  isDirectVideoUrl,
  sanitizeHttpUrl,
} from '../utils/youtube';
import { PosterArtwork } from './PosterArtwork';

interface TrailerPlayerProps {
  item: MediaItem;
  autoPlay?: boolean;
  playNonce?: number;
  activeEpisode?: Episode | null;
}

type SubtitleMode = 'both' | 'en' | 'off';

function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function TrailerPlayer({
  item,
  autoPlay = false,
  playNonce = 0,
  activeEpisode = null,
}: TrailerPlayerProps) {
  const youtubeId = extractYouTubeVideoId(item.videoUrl);
  const safeDirectVideo = isDirectVideoUrl(item.videoUrl)
    ? sanitizeHttpUrl(item.videoUrl)
    : undefined;

  const containerRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  const [isYouTubeActive, setIsYouTubeActive] = useState(
    Boolean(youtubeId && autoPlay)
  );
  const [embedKey, setEmbedKey] = useState(0);

  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [subtitleMode, setSubtitleMode] = useState<SubtitleMode>('both');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const duration = item.trailerDuration;

  // Reset player state when switching title, episode, or re-triggering Play
  useEffect(() => {
    setCurrentTime(0);
    setIsPlaying(autoPlay);
    if (youtubeId) {
      setIsYouTubeActive(autoPlay || playNonce > 0);
      setEmbedKey((prev) => prev + 1);
    } else {
      setIsYouTubeActive(false);
    }
  }, [item.id, activeEpisode?.number, autoPlay, playNonce, youtubeId]);

  // Smooth playback timer for built-in interactive preview (when no YouTube/MP4 URL)
  useEffect(() => {
    if (youtubeId || safeDirectVideo || !isPlaying) return;
    let lastTick = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const delta = (now - lastTick) / 1000;
      lastTick = now;
      setCurrentTime((prev) => {
        const next = prev + delta;
        if (next >= duration) {
          setIsPlaying(false);
          return duration;
        }
        return next;
      });
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, duration, youtubeId, safeDirectVideo]);

  // Subtle Web Audio cinematic drone for built-in fallback preview
  useEffect(() => {
    if (youtubeId || safeDirectVideo) return;

    if (isPlaying && !isMuted) {
      try {
        if (!audioCtxRef.current) {
          const AudioContextCtor =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
              .webkitAudioContext;
          const ctx = new AudioContextCtor();
          const gain = ctx.createGain();
          gain.gain.value = 0.0001;

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 360;

          const osc1 = ctx.createOscillator();
          osc1.type = 'sine';
          osc1.frequency.value = 110;

          const osc2 = ctx.createOscillator();
          osc2.type = 'triangle';
          osc2.frequency.value = 164.81;

          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);

          osc1.start();
          osc2.start();

          audioCtxRef.current = ctx;
          masterGainRef.current = gain;
        }

        if (audioCtxRef.current.state === 'suspended') {
          void audioCtxRef.current.resume();
        }
        if (masterGainRef.current && audioCtxRef.current) {
          masterGainRef.current.gain.setTargetAtTime(
            0.045,
            audioCtxRef.current.currentTime,
            0.25
          );
        }
      } catch {
        // Ignore browser audio restrictions gracefully
      }
    } else if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        0.0001,
        audioCtxRef.current.currentTime,
        0.15
      );
    }
  }, [isPlaying, isMuted, youtubeId, safeDirectVideo]);

  // Clean up Web Audio on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
        masterGainRef.current = null;
      }
    };
  }, []);

  // Track fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // 1) Inline YouTube Player (supports public & unlisted YouTube links)
  if (youtubeId) {
    let startSeconds: string | null = null;
    if (item.videoUrl) {
      try {
        const parsed = new URL(item.videoUrl);
        const rawStart = parsed.searchParams.get('start') || parsed.searchParams.get('t');
        const numericMatch = rawStart?.match(/^\d+/);
        startSeconds = numericMatch ? numericMatch[0] : null;
      } catch {
        startSeconds = null;
      }
    }

    return (
      <div className="w-full bg-[#080808] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] flex items-center justify-center">
        <div
          className="relative aspect-video bg-[#080808] border border-white/10 select-none"
          style={{
            width: 'min(100%, calc((100dvh - 4rem) * 16 / 9))',
            aspectRatio: '16 / 9',
          }}
        >
          {isYouTubeActive ? (
            <iframe
              key={`${youtubeId}-${embedKey}`}
              src={buildYouTubeEmbedUrl(youtubeId, {
                autoPlay: true,
                start: startSeconds,
              })}
              title={`${item.title} — Video Player`}
              className="block w-full h-full border-0 bg-[#080808]"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <div className="relative w-full h-full group overflow-hidden">
              <PosterArtwork
                item={item}
                variant="backdrop"
                priority
                className="w-full h-full"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/55"
                aria-hidden="true"
              />

              <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between px-4 py-3 text-xs">
                <div className="min-w-0">
                  <p className="font-display font-semibold text-[#F5F3EE] truncate">
                    {activeEpisode
                      ? `Ep ${activeEpisode.number}: ${activeEpisode.title}`
                      : item.title}
                  </p>
                  <p className="text-[11px] text-[#D6D1C7]/80 truncate mt-0.5">
                    Tap to play inline
                  </p>
                </div>
                <span className="text-[11px] font-medium text-[#F5C518] whitespace-nowrap shrink-0 ml-3">
                  YouTube HD
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsYouTubeActive(true);
                  setEmbedKey((prev) => prev + 1);
                }}
                aria-label={`Play ${item.title}`}
                className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#F5C518]"
              >
                <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#F5C518] hover:bg-[#FFD43B] active:scale-95 text-[#0D0D0D] flex items-center justify-center shadow-2xl transition-[transform,background-color] duration-150">
                  <Play
                    className="w-7 h-7 sm:w-8 sm:h-8 fill-current translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </button>

              <div className="pointer-events-none absolute bottom-3 inset-x-4 z-10 flex items-center justify-between text-xs text-[#D6D1C7]">
                <span className="truncate">{item.bengaliTitle}</span>
                <span className="tabular-nums shrink-0 ml-3">{item.duration}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2) Direct MP4 / WebM Video Stream Player
  if (safeDirectVideo) {
    return (
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#0A0A0A] border border-white/10">
        <video
          key={`${safeDirectVideo}-${playNonce}`}
          src={safeDirectVideo}
          poster={item.backdropImage ?? item.posterImage}
          controls
          playsInline
          autoPlay={autoPlay || playNonce > 0}
          className="w-full h-full object-contain bg-black"
        />
      </div>
    );
  }

  // 3) Built-in Interactive Cinema Preview Player (fallback titles)
  const togglePlay = () => {
    if (currentTime >= duration - 0.1) {
      setCurrentTime(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const skip = (delta: number) => {
    setCurrentTime((prev) => Math.min(duration, Math.max(0, prev + delta)));
  };

  const cycleSubtitles = () => {
    setSubtitleMode((prev) =>
      prev === 'both' ? 'en' : prev === 'en' ? 'off' : 'both'
    );
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in iframe sandboxes
    }
  };

  const activeCue =
    item.trailerCues.find(
      (cue) => currentTime >= cue.start && currentTime < cue.end
    ) ?? item.trailerCues[item.trailerCues.length - 1];

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#0A0A0A] border border-white/10 select-none group"
    >
      {/* Animated visual stage */}
      <div
        className={`absolute inset-0 animate-ken-burns ${
          isPlaying ? '' : 'animate-ken-burns-paused'
        }`}
      >
        <PosterArtwork
          item={item}
          variant="backdrop"
          priority
          className="w-full h-full"
        />
      </div>

      {/* Cinema vignette and contrast scrim */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/25 to-black/60"
        aria-hidden="true"
      />

      {/* Top cinema bar: Scene & preview info */}
      <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between px-4 py-3 text-xs">
        <div className="min-w-0">
          <p className="font-display font-semibold text-[#F5F3EE] truncate">
            {activeEpisode
              ? `Ep ${activeEpisode.number}: ${activeEpisode.title}`
              : `${item.title} — Official Preview`}
          </p>
          {activeCue && (
            <p className="text-[11px] text-[#D6D1C7]/80 truncate mt-0.5">
              {activeCue.sceneLabel}
            </p>
          )}
        </div>
        <span className="text-[11px] font-medium text-[#F5C518] whitespace-nowrap shrink-0 ml-3">
          HD Preview
        </span>
      </div>

      {/* Center tap-to-play / pause button */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
        className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer focus-visible:outline-none"
      >
        <span
          className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-[opacity,transform,background-color] duration-200 ${
            isPlaying
              ? 'opacity-0 group-hover:opacity-100 bg-black/55 backdrop-blur-md text-[#F5F3EE] scale-95 group-hover:scale-100'
              : 'opacity-100 bg-[#F5C518] text-[#0D0D0D] scale-100 hover:bg-[#FFD43B] shadow-xl'
          }`}
        >
          {isPlaying ? (
            <Pause
              className="w-7 h-7 sm:w-8 sm:h-8 fill-current"
              aria-hidden="true"
            />
          ) : (
            <Play
              className="w-7 h-7 sm:w-8 sm:h-8 fill-current translate-x-0.5"
              aria-hidden="true"
            />
          )}
        </span>
      </button>

      {/* Synchronized subtitles */}
      {subtitleMode !== 'off' && activeCue && (
        <div
          className="pointer-events-none absolute inset-x-4 bottom-[74px] sm:bottom-[82px] z-20 flex flex-col items-center text-center"
          aria-live="polite"
        >
          <div className="max-w-xl px-3.5 py-2 rounded-lg bg-black/70 backdrop-blur-sm">
            {subtitleMode === 'both' && (
              <p className="text-xs sm:text-sm font-semibold text-[#F5C518] leading-snug">
                {activeCue.bengaliLine}
              </p>
            )}
            <p className="text-xs sm:text-sm text-[#F5F3EE] leading-snug mt-0.5">
              {activeCue.englishLine}
            </p>
          </div>
        </div>
      )}

      {/* Bottom controls bar */}
      <div className="absolute bottom-0 inset-x-0 z-20 px-3 sm:px-4 pb-2.5 pt-4 bg-gradient-to-t from-black/95 via-black/75 to-transparent">
        {/* Scrubber */}
        <div className="relative flex items-center h-5 mb-1">
          <div className="w-full h-1 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full bg-[#F5C518] rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={currentTime}
            onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
            aria-label="Seek preview timeline"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>

        {/* Control buttons row */}
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#F5F3EE] hover:text-[#F5C518] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-current" aria-hidden="true" />
              ) : (
                <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => skip(-10)}
              aria-label="Rewind 10 seconds"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#D6D1C7] hover:text-[#F5F3EE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => skip(10)}
              aria-label="Forward 10 seconds"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#D6D1C7] hover:text-[#F5F3EE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
            >
              <RotateCw className="w-4 h-4" aria-hidden="true" />
            </button>

            <span className="ml-1 text-xs font-medium tabular-nums text-[#D6D1C7] whitespace-nowrap">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={cycleSubtitles}
              aria-label={`Subtitles: ${subtitleMode}`}
              title={`Subtitles: ${subtitleMode === 'both' ? 'Bengali + English' : subtitleMode === 'en' ? 'English' : 'Off'}`}
              className={`min-w-[44px] min-h-[44px] px-2 flex items-center justify-center gap-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518] whitespace-nowrap ${
                subtitleMode !== 'off'
                  ? 'text-[#F5C518]'
                  : 'text-[#9C978E] hover:text-[#F5F3EE]'
              }`}
            >
              <Subtitles className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">
                {subtitleMode === 'both'
                  ? 'BN/EN'
                  : subtitleMode === 'en'
                    ? 'EN'
                    : 'Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label={isMuted ? 'Unmute ambient score' : 'Mute ambient score'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#D6D1C7] hover:text-[#F5F3EE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#F5C518]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#D6D1C7] hover:text-[#F5F3EE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F5C518]"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
