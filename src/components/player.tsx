'use client'
/**
 * React Video Player (TypeScript, TSX) — full-viewport option (no overflow), custom controls, HLS-ready.
 *
 * Props:
 * - src: string (mp4/webm or .m3u8)
 * - poster?: string
 * - captions?: { src, srclang, label?, default? }[]
 * - startTime?: number
 * - className?: string
 * - initialMuted?: boolean
 * - pipEnabled?: boolean
 * - fillViewport?: boolean (default true) — fills 100vw x 100vh without overflow
 * - fit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down' (default 'contain')
 */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { FaDownLeftAndUpRightToCenter } from "react-icons/fa6";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { FaUpRightAndDownLeftFromCenter } from "react-icons/fa6";
import { FaForward } from "react-icons/fa6";
import { FaBackward } from "react-icons/fa6";
import { FaVolumeHigh } from "react-icons/fa6";
import { FaVolumeLow } from "react-icons/fa6";
import { FaVolumeOff } from "react-icons/fa6";
import { FaVolumeXmark } from "react-icons/fa6";
import "@/assets/css/player.css"

const FullscreenIcon = FaUpRightAndDownLeftFromCenter as unknown as React.FC;
const ContractIcon = FaDownLeftAndUpRightToCenter as unknown as React.FC;
const ArrowUpRightIcon = FaArrowUpRightFromSquare as unknown as React.FC;
const ForwardIcon = FaForward as unknown as React.FC;
const BackwardIcon = FaBackward as unknown as React.FC;
const VolumeHigh = FaVolumeHigh as unknown as React.FC;
const VolumeLow = FaVolumeLow as unknown as React.FC;
const VolumeOff = FaVolumeOff as unknown as React.FC;
const VolumeMuted = FaVolumeXmark as unknown as React.FC;

type CaptionTrack = {
  src: string;
  srclang: string;
  label?: string;
  default?: boolean;
};

export type VideoPlayerProps = {
  title: string;
  episode: string;
  src: string;
  poster?: string;
  captions?: CaptionTrack[];
  startTime?: number;
  className?: string;
  initialMuted?: boolean;
  pipEnabled?: boolean;
  /** If true, the player fills the viewport (100vw x 100vh) without overflow. */
  fillViewport?: boolean;
  /** Video object-fit mode; 'contain' keeps full video visible. */
  fit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
  onEnd?: () => void;
};

declare global {
  interface Window { Hls?: any }
  interface Document {
    webkitExitFullscreen?: () => Promise<void> | void;
    msExitFullscreen?: () => Promise<void> | void;
    webkitFullscreenElement?: Element | null;
    msFullscreenElement?: Element | null;
  }
  interface HTMLElement {
    webkitRequestFullscreen?: () => Promise<void> | void;
    msRequestFullscreen?: () => Promise<void> | void;
  }
}

function formatTime(s: number): string {
  if (!Number.isFinite(s)) return "00:00";
  const sign = s < 0 ? "-" : "";
  s = Math.max(0, Math.floor(Math.abs(s)));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return sign + (h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`);
}

const supportsNativeHls = (): boolean => {
  if (typeof window === "undefined") return false;
  const video = document.createElement("video");
  return video.canPlayType("application/vnd.apple.mpegurl") !== "";
};

export default function VideoPlayer({
  title,
  episode,
  src,
  poster,
  captions = [],
  startTime = 0,
  className = "",
  initialMuted = false,
  pipEnabled = true,
  fillViewport = true,
  fit = 'contain',
  onEnd
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLInputElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const wasPlayingRef = useRef<boolean>(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(initialMuted);
  const [volume, setVolume] = useState(1);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubValue, setScrubValue] = useState<number>(0);
  const [bufferedRanges, setBufferedRanges] = useState<Array<[number, number]>>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [activeTrack, setActiveTrack] = useState<string | null>(null);
  const [usingNativeHls, setUsingNativeHls] = useState(false);
  const [seekingTime, setSeekingTime] = useState<number | null>(null);

  const storageKey = useMemo(() => `vp:${src}`, [src]);

  const handleScrubStart = () => {
    const v = videoRef.current;
    if (!v) return;
    // setIsScrubbing(true);
    wasPlayingRef.current = !v.paused;
    v.pause();
  };

// ขณะลาก (เปลี่ยนค่า slider)
const onScrubChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const val = Number(e.target.value);
  if (isScrubbing) {
    setScrubValue(val); // เก็บค่าไว้เฉย ๆ
  } else {
    const v = videoRef.current;
    if (!v) return;
    const t = duration * (val / 100);
    v.currentTime = t;
    setCurrentTime(t);
  }
};

  // ปล่อยแล้ว commit เวลา
  const finalizeScrub = () => {
    const v = videoRef.current;
    const slider = progressRef.current;
    if (!v || !slider) return;

    const val = Number(slider.value);
    const t = duration * (val / 100);
    v.currentTime = t;
    setCurrentTime(t);
    // setIsScrubbing(false);

    if (wasPlayingRef.current) {
      v.focus(); // focus video ก่อน
      requestAnimationFrame(() => { // เล่นใน frame ถัดไป
        v.play().catch((err) => {
          console.warn("Resume play blocked:", err);
        });
      });
    }
  };

  // Load/persist settings
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      if (typeof saved.volume === "number") setVolume(saved.volume);
      if (typeof saved.playbackRate === "number") setPlaybackRate(saved.playbackRate);
      if (typeof saved.muted === "boolean") setIsMuted(saved.muted);
    } catch {}
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ volume, playbackRate, muted: isMuted }));
    } catch {}
  }, [storageKey, volume, playbackRate, isMuted]);

  // Initialize element properties
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = isMuted;
    v.volume = volume;
    v.playbackRate = playbackRate;
  }, [isMuted, volume, playbackRate]);

  // Media events
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const onLoadedMetadata = () => {
      setDuration(v.duration || 0);
      if (startTime > 0) v.currentTime = Math.min(startTime, v.duration || startTime);
    };
    const onTimeUpdate = () => {
      if (!isScrubbing) {
        setCurrentTime(v.currentTime || 0)
      };
    };
    const onProgress = () => {
      const ranges: Array<[number, number]> = [];
      for (let i = 0; i < v.buffered.length; i++) {
        ranges.push([v.buffered.start(i), v.buffered.end(i)]);
      }
      setBufferedRanges(ranges);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onRateChange = () => setPlaybackRate(v.playbackRate || 1);
    const onVolumeChange = () => {
      setVolume(v.volume);
      setIsMuted(v.muted);
    };

    v.addEventListener("loadedmetadata", onLoadedMetadata);
    v.addEventListener("timeupdate", onTimeUpdate);
    v.addEventListener("progress", onProgress);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    v.addEventListener("ratechange", onRateChange);
    v.addEventListener("volumechange", onVolumeChange);

    return () => {
      v.removeEventListener("loadedmetadata", onLoadedMetadata);
      v.removeEventListener("timeupdate", onTimeUpdate);
      v.removeEventListener("progress", onProgress);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("ratechange", onRateChange);
      v.removeEventListener("volumechange", onVolumeChange);
    };
  }, [startTime, isScrubbing]);

  // HLS handling
  useEffect(() => {
    let hls: any | undefined;
    const v = videoRef.current;
    if (!v || !src) return;

    const isM3u8 = /\.m3u8($|\?)/i.test(src);
    if (!isM3u8) {
      setUsingNativeHls(false);
      v.src = src;
      return () => {};
    }

    if (supportsNativeHls()) {
      setUsingNativeHls(true);
      v.src = src;
      return () => {};
    }

    setUsingNativeHls(false);
    const setup = async () => {
      try {
        let HlsCtor = window.Hls;
        if (!HlsCtor) {
          const mod = await import("hls.js");
          HlsCtor = (mod as any).default;
        }
        if (HlsCtor && HlsCtor.isSupported()) {
          hls = new HlsCtor();
          hls.loadSource(src);
          hls.attachMedia(v);
        } else {
          v.src = src; // last resort
        }
      } catch (e) {
        console.warn("Failed to initialize hls.js", e);
        v.src = src;
      }
    };
    setup();

    return () => { if (hls) hls.destroy(); };
  }, [src]);

  // Fullscreen change
  useEffect(() => {
    const onFsChange = () => {
      const doc = document as Document;
      const fsEl = doc.fullscreenElement || (doc as any).webkitFullscreenElement || (doc as any).msFullscreenElement;
      setIsFullscreen(!!fsEl);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange as any);
    document.addEventListener("msfullscreenchange", onFsChange as any);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange as any);
      document.removeEventListener("msfullscreenchange", onFsChange as any);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea") return;

      const v = videoRef.current;
      if (!v) return;

      switch (e.key.toLowerCase()) {
        case " ":
        case "k":
          e.preventDefault();
          togglePlay();
          break;
        case "arrowright":
        case "l":
          seekBy(5);
          break;
        case "arrowleft":
        case "j":
          seekBy(-5);
          break;
        case ".":
        case ">":
          changeSpeed(0.25);
          break;
        case ",":
        case "<":
          changeSpeed(-0.25);
          break;
        case "m":
          toggleMute();
          break;
        case "f":
          toggleFullscreen();
          break;
        case "p":
          if (pipEnabled) togglePiP();
          break;
        case "c":
          cycleCaptions();
          break;
        default: {
          if (/^[0-9]$/.test(e.key)) {
            const pct = Number(e.key) / 10; // 0..0.9
            if (duration) v.currentTime = duration * pct;
          }
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [duration, pipEnabled]);

  // Smooth progress UI with rAF while playing (more frequent than 'timeupdate')
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const tick = () => {
      if (v && !isScrubbing) setCurrentTime(v.currentTime || 0);
      rafRef.current = requestAnimationFrame(tick);
    };

    if (!isPlaying) return () => { /* no-op */ };

    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isPlaying, isScrubbing]);

  const togglePlay = async () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused || v.ended) {
      try { await v.play(); } catch { /* Autoplay possibly blocked */ }
    } else {
      v.pause();
    }
  };

  const seekBy = (delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    const dur = duration || v.duration || 0;
    v.currentTime = Math.min(Math.max(0, v.currentTime + delta), dur);
  };

  const onScrubPointerDown = () => {
    // setIsScrubbing(true);
    wasPlayingRef.current = isPlaying;
    videoRef.current?.pause();

    const onUp = () => {
      finalizeScrub();
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointerup', onUp, { once: true });
  };

  const changeSpeed = (delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    const next = Math.min(2, Math.max(0.25, (v.playbackRate || 1) + delta));
    v.playbackRate = next;
    setPlaybackRate(next);
  };

  const setSpeed = (rate: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = rate;
    setPlaybackRate(rate);
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
  };

  const onVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const val = Number(e.target.value);
    v.volume = val;
    v.muted = val === 0;
    setVolume(val);
    setIsMuted(v.muted);
  };

  const toggleFullscreen = async () => {
    const toggleFullScreenGlobal = async () => {
      const el = containerRef.current as HTMLElement | null;
      if (!el) return;
      const doc = document as Document;
      if (!isFullscreen) {
        if (el.requestFullscreen) await el.requestFullscreen();
        else if ((el as any).webkitRequestFullscreen) await (el as any).webkitRequestFullscreen();
        else if ((el as any).msRequestFullscreen) await (el as any).msRequestFullscreen();
      } else {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if ((doc as any).webkitExitFullscreen) await (doc as any).webkitExitFullscreen();
        else if ((doc as any).msExitFullscreen) await (doc as any).msExitFullscreen();
      }
    }

    const toggleFullscreeniOS = async () => {
      const video = videoRef.current as HTMLVideoElement | null;
      if (!video) return;

      if (!isFullscreen) {
        // สำหรับ iOS Safari
        if ((video as any).webkitEnterFullscreen) {
          (video as any).webkitEnterFullscreen();
        } else if (video.requestFullscreen) {
          await video.requestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          (document as any).webkitExitFullscreen();
        }
      }
    };

    const userAgent = navigator.userAgent.toLowerCase();
    const safari = /safari/.test(userAgent) && !/chrome/.test(userAgent);

    if(safari)
    {
      toggleFullscreeniOS();
    }
    else
    {
      toggleFullScreenGlobal();
    }
  };

  const togglePiP = async () => {
    try {
      const v = videoRef.current;
      if (!v) return;
      if ((document as any).pictureInPictureElement) {
        await (document as any).exitPictureInPicture();
      } else if ((document as any).pictureInPictureEnabled && !(v as any).disablePictureInPicture) {
        await (v as any).requestPictureInPicture();
      }
    } catch (e) {
      console.warn("PiP not available", e);
    }
  };

  const cycleCaptions = () => {
    const v = videoRef.current;
    if (!v || !v.textTracks) return;
    const tracks = Array.from(v.textTracks);
    if (tracks.length === 0) return;
    const enabledIdx = tracks.findIndex((t) => t.mode === "showing");
    tracks.forEach((t) => (t.mode = "disabled"));
    const nextIdx = (enabledIdx + 1) % (tracks.length + 1); // +1 => off
    if (nextIdx < tracks.length) {
      tracks[nextIdx].mode = "showing";
      setActiveTrack((tracks[nextIdx] as TextTrack).label || (tracks[nextIdx] as TextTrack).language || "CC");
    } else {
      setActiveTrack(null);
    }
  };

  // Buffered background style
  const bufferedStyle = useMemo<React.CSSProperties>(() => {
    if (!duration || bufferedRanges.length === 0) return {};
    const gradients = bufferedRanges.map(([start, end]) => {
      const s = Math.max(0, Math.min(100, (start / duration) * 100));
      const e = Math.max(0, Math.min(100, (end / duration) * 100));
      return `rgba(255,255,255,0.35) ${s}% ${e}%`;
    });
    if (gradients.length === 0) return {};
    return {
      backgroundImage: `linear-gradient(to right, ${gradients.join(", ")})`,
      backgroundSize: "100% 4px",
      backgroundRepeat: "no-repeat",
      backgroundPosition: "center",
    };
  }, [bufferedRanges, duration]);

  const containerClasses = (
    `${fillViewport ? 'w-full h-screen' : 'relative w-full max-w-4xl mx-auto'} ` +
    `group select-none ${className || ''}`
  ).trim();

  const handleOnEnded = () => {
    if(!onEnd) return;
    onEnd();
  }

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // บาง browser อาจบล็อค auto-play ถ้าไม่มี interaction
        console.warn("Autoplay ถูกบล็อค");
      });
    }
  }, [src]);

  return (
    <div
      ref={containerRef}
      className={containerClasses}
      onMouseMove={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
      onTouchStart={() => setShowControls(true)}
    >
      <div className={`relative bg-black overflow-hidden ${fillViewport ? 'w-full h-full' : 'rounded-2xl shadow-xl'}`}>
        <video
          ref={videoRef}
          poster={poster}
          playsInline
          className={`w-full h-full object-${fit || "contain"}`}
          style={{ maxWidth: "100%", maxHeight: "100%" }}
          onClick={togglePlay}
          onEnded={handleOnEnded}
        >
          {!/\.m3u8($|\?)/i.test(src) && <source src={src} />}
          {captions?.map((t, idx) => (
            <track
              key={`${t.srclang}-${idx}`}
              src={t.src}
              srcLang={t.srclang}
              kind="subtitles"
              label={t.label}
              default={t.default}
            />
          ))}
        </video>

        {/* Overlay Controls */}
        <div
          className={`absolute inset-0 flex flex-col justify-end transition-opacity duration-[.6s] ${
            showControls || !isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
          style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)' }}
        >
          {/* Top status */}
          <div className="flex items-center justify-between px-4 pt-3 text-white/90 text-xs">
            <div className="flex items-center gap-3">
              <div className="px-2 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/10">
                {/* {usingNativeHls ? 'HLS (Native)' : /\.m3u8/i.test(src) ? 'HLS (hls.js)' : 'File'} */}
                {title}
              </div>
              <div className="px-2 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/10">
                {/* {usingNativeHls ? 'HLS (Native)' : /\.m3u8/i.test(src) ? 'HLS (hls.js)' : 'File'} */}
                ตอนที่ {episode}
              </div>
            </div>
            {activeTrack && (
              <div className="px-2 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/10">CC: {activeTrack}</div>
            )}
          </div>

          {/* Progress */}
          <div className="px-4 mt-2">
            <input
              ref={progressRef}
              type="range"
              min={0}
              max={100}
              step={0.1}
              value={
                isScrubbing
                  ? scrubValue
                  : duration
                  ? (currentTime / duration) * 100
                  : 0
              }
              // onChange={onScrubChange}
              onInput={onScrubChange as any}
              onPointerDown={onScrubPointerDown}
              onPointerUp={finalizeScrub}
              className="w-full appearance-none cursor-pointer h-2 bg-white/20 rounded-full"
              style={bufferedStyle}
              onChange={onScrubChange}
              onMouseUp={handleScrubStart}
              onTouchEnd={finalizeScrub}
            />
            <div className="flex justify-between text-[11px] text-white/80 mt-1">
              <span>{formatTime((isScrubbing ? scrubValue : currentTime))}</span>
              <span>{formatTime(duration || 0)}</span>
            </div>
          </div>

          {/* Bottom controls */}
          {/* CSS: hide speed & PiP while hovering volume */}
          <style>{`
            .controls-row:has(.vol-hover:hover) .hide-on-vol-hover {
              opacity: 0 !important;
              pointer-events: none !important;
              transform: translateY(2px);
            }
          `}</style>
          <div className="controls-row flex items-center justify-between gap-3 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <button onClick={togglePlay} className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur border border-white/10" aria-label={isPlaying ? 'Pause' : 'Play'} title="K or Space">
                {isPlaying ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                )}
              </button>

              {/* <div className="flex items-center gap-2">
                <button onClick={() => seekBy(-10)} className="px-2 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs" title="J / ← 10s">
                  <BackwardIcon />
                </button>
                <button onClick={() => seekBy(10)} className="px-2 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs" title="L / → 10s">
                  <ForwardIcon />
                </button>
              </div> */}

              <div className="flex items-center gap-2 ml-2">
                {/* Volume: show slider on hover */}
                <div className="relative group/vol inline-flex items-center vol-hover">
                  <button onClick={toggleMute} className="px-2 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-sm" title="M">
                    {isMuted || volume === 0 ? (
                      <VolumeMuted />
                    ) : volume < 0.5 ? (
                      <VolumeLow />
                    ) : (
                      <VolumeHigh />
                    )}
                  </button>
                  {/* Hover popup slider (to the right of the icon) with a small hover bridge */}
                  <div className="absolute left-full top-0 bottom-0 w-2"></div>
                  <div className="absolute left-full top-1/2 -translate-y-1/2 opacity-0 scale-95 pointer-events-none group-hover/vol:opacity-100 group-hover/vol:scale-100 group-hover/vol:pointer-events-auto transition-all duration-150">
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={isMuted ? 0 : volume}
                      onChange={onVolume}
                      className="ml-2 w-28 h-2 bg-white/20 rounded-full appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>

            </div>

            <div className="flex items-center gap-2">
              {/* <div className="relative hide-on-vol-hover transition-opacity duration-[.3s]">
                <details className="group">
                  <summary className="list-none px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 cursor-pointer">
                    <p className="text-xs">
                      {playbackRate.toFixed(2)}x
                    </p>
                  </summary>
                  <div className="absolute right-0 bottom-full mb-2 min-w-28 rounded-xl bg-black/85 text-white border border-white/10 p-1 backdrop-blur">
                    {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((r) => (
                      <button
                        key={r}
                        onClick={() => setSpeed(r)}
                        className={`
                          w-full text-left px-3 py-2 rounded-lg hover:bg-white/10
                          ${r === playbackRate ? 'bg-white/10' : ''}
                        `}
                      >
                        <p className="text-xs">
                          {r.toFixed(2)}x
                        </p>
                      </button>
                    ))}
                  </div>
                </details>
              </div> */}

              {/* {captions?.length > 0 && (
                <button onClick={cycleCaptions} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10" title="C">CC</button>
              )}
              {pipEnabled && (
                <button onClick={togglePiP} className="hide-on-vol-hover transition-opacity duration-[.3s] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10" title="P">
                  <p className="text-xs">
                    <ArrowUpRightIcon />
                  </p>
                </button>
              )} */}

              {/* Fullscreen */}
              <button onClick={toggleFullscreen} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10" title="F">
                {isFullscreen ? (
                  // <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M14 10V4h6v6h-2V6h-4v4h-2zm-4 4v6H4v-6h2v4h4v-4h2z"/></svg>
                  <p className="text-xs">
                    <ContractIcon />
                  </p>
                ) : (
                  <p className="text-xs">
                    <FullscreenIcon />
                  </p>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Hide helper row when using full viewport */}
      <div className={`${fillViewport ? 'hidden' : 'text-xs text-gray-500 mt-2 px-1'}`}>
        Shortcuts: Space/K play‑pause · J/← −5s · L/→ +5s · M mute · {'<'}{'/'}{'>'} / , . speed · C captions · F fullscreen · P PiP · 0–9 seek
      </div>
    </div>
  );
}
