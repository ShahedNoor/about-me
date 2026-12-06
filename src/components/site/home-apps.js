"use client";

import Link from "next/link";
import { useState } from "react";

import { mediaKind, mediaSrc, youtubeId } from "@/lib/media";
import { AutoVideo, YouTubeEmbed } from "./app-media";
import { appPlatforms } from "./app-parts";

/** How long each app stays up before the next one, in ms. Matches the ring animation. */
const SLIDE_MS = 7000;

function AppIcon({ app }) {
  const icon = mediaSrc(app.posterUrl);
  if (icon) {
    // eslint-disable-next-line @next/next/no-img-element -- icons come from any host set in the admin
    return <img src={icon} alt="" className="size-full rounded-[11px] object-cover" />;
  }
  return <span className="text-lg font-bold">{app.title.charAt(0)}</span>;
}

/** The app's clip or still, in a phone-shaped frame. */
function AppScreen({ app }) {
  const kind = mediaKind(app.mediaUrl);
  const media = mediaSrc(app.mediaUrl);
  const poster = mediaSrc(app.posterUrl);

  if (kind === "video" && media) {
    return <AutoVideo src={media} poster={poster} title={app.title} className="size-full object-cover" />;
  }
  if (kind === "image" && media) {
    // eslint-disable-next-line @next/next/no-img-element -- media can come from any host set in the admin
    return <img src={media} alt={`${app.title} screenshot`} loading="lazy" className="size-full object-cover" />;
  }
  return (
    <div className="mk-screen-empty flex size-full flex-col items-center justify-center gap-5 p-6">
      {kind === "youtube" ? (
        <div className="w-full">
          <YouTubeEmbed id={youtubeId(app.mediaUrl)} title={app.title} />
        </div>
      ) : poster ? (
        // eslint-disable-next-line @next/next/no-img-element -- images come from any host set in the admin
        <img src={poster} alt="" loading="lazy" className="w-2/5 rounded-[22%] object-contain shadow-2xl shadow-black/20" />
      ) : (
        <span className="mk-icon !size-24 !rounded-[28%] text-4xl font-bold">{app.title.charAt(0)}</span>
      )}
    </div>
  );
}

/**
 * The tall card on the home page: one app at a time, moving on by itself.
 * The ring around the icon fills while an app is showing; hovering pauses it.
 * With reduced motion nothing moves on its own and the dots still work.
 */
export function HomeApps({ apps }) {
  const [index, setIndex] = useState(0);
  const app = apps[index];
  const color = app.color || "#ea580c";
  const platforms = appPlatforms(app);
  const next = () => setIndex((i) => (i + 1) % apps.length);

  return (
    <article className="mk-card mk-apps group relative flex flex-col" style={{ "--c": color }}>
      <Link href="/apps" className="flex flex-1 flex-col">
        <div className="mk-card-body">
          <div className="relative mb-3 size-12">
            <div key={`i${index}`} className="mk-icon mk-swap">
              <AppIcon app={app} />
            </div>
            {apps.length > 1 ? (
              <svg aria-hidden viewBox="0 0 50 50" className="mk-ring">
                <rect
                  key={`r${index}`}
                  x="1"
                  y="1"
                  width="48"
                  height="48"
                  rx="13"
                  pathLength="100"
                  style={{ animationDuration: `${SLIDE_MS}ms` }}
                  onAnimationEnd={next}
                />
              </svg>
            ) : null}
          </div>
          <div key={`t${index}`} className="mk-swap">
            <div className="mk-meta-row">
              <span className="mk-verb">Apps</span>
              {platforms.length ? (
                <>
                  <span className="mk-dot">·</span>
                  <span className="mk-meta">{platforms.join(" / ")}</span>
                </>
              ) : null}
            </div>
            <h2 className="mk-title">{app.title}</h2>
            {app.tagline || app.desc ? <p className="mk-desc line-clamp-2">{app.tagline || app.desc}</p> : null}
          </div>
        </div>
        <div key={`m${index}`} className="mk-screen mk-swap">
          <AppScreen app={app} />
        </div>
      </Link>

      {apps.length > 1 ? (
        <div role="group" aria-label="Featured apps" className="absolute right-[18px] top-4 flex h-12 items-center">
          {apps.map((a, i) => (
            <button
              key={a.id}
              type="button"
              aria-label={`Show ${a.title}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className="mk-pager-dot"
            >
              <span />
            </button>
          ))}
        </div>
      ) : null}
    </article>
  );
}
