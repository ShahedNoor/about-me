"use client";

import { useEffect, useRef, useState } from "react";

const frame = "max-h-full max-w-full rounded-2xl object-contain shadow-2xl shadow-black/25 ring-1 ring-black/5";

/**
 * A silent looping clip that only downloads and plays while it's on screen.
 * With reduced motion it stays on the still image and shows controls instead.
 */
export function AutoVideo({ src, poster, title, className = frame }) {
  const ref = useRef(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return undefined;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Stay on the still image; the visitor can press play.
      video.controls = true;
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (video.preload !== "auto") video.preload = "auto";
          video.play().catch(() => {
            video.controls = true;
          });
        } else {
          video.pause();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster || undefined}
      muted
      loop
      playsInline
      preload="none"
      aria-label={title ? `${title} demo` : "App demo"}
      className={className}
    />
  );
}

/** A YouTube thumbnail that turns into the player when clicked, so nothing loads from YouTube until then. */
export function YouTubeEmbed({ id, title }) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={title ? `${title} video` : "App video"}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="aspect-video w-full rounded-2xl shadow-2xl shadow-black/25"
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Play ${title || "the"} video`}
      className="group/play relative block aspect-video w-full overflow-hidden rounded-2xl shadow-2xl shadow-black/25"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- YouTube thumbnail */}
      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover" />
      <span className="glass-bar absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-ink transition group-hover/play:scale-110">
        <svg viewBox="0 0 24 24" className="ml-0.5 size-5" fill="currentColor" aria-hidden>
          <path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z" />
        </svg>
      </span>
    </button>
  );
}
