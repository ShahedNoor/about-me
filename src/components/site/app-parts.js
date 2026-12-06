import { mediaKind, mediaSrc, youtubeId } from "@/lib/media";

import { AutoVideo, YouTubeEmbed } from "./app-media";
import {
  AndroidIcon,
  AppleIcon,
  ArrowUpRightIcon,
  GlobeIcon,
  GooglePlayIcon,
  WindowsIcon,
} from "./icons";

const LINKS = [
  { key: "googlePlayUrl", label: "Google Play", Icon: GooglePlayIcon },
  { key: "appStoreUrl", label: "App Store", Icon: AppleIcon },
  { key: "windowsStoreUrl", label: "Microsoft Store", Icon: WindowsIcon },
  { key: "apkUrl", label: "Android APK", Icon: AndroidIcon },
  { key: "websiteUrl", label: "Website", Icon: GlobeIcon },
];

/** The app's store and website links that are filled in, in a fixed order. */
export function appLinks(app) {
  return LINKS.filter(({ key }) => app[key]).map((link) => ({ ...link, href: app[link.key] }));
}

/** Platform names for an app, from the stores it's in. */
export function appPlatforms(app) {
  const platforms = [];
  if (app.googlePlayUrl || app.apkUrl) platforms.push("Android");
  if (app.appStoreUrl) platforms.push("iOS");
  if (app.windowsStoreUrl) platforms.push("Windows");
  return platforms;
}

export function AppLinks({ app, size = "md" }) {
  const links = appLinks(app);
  if (!links.length) return null;
  const pad = size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm";
  return (
    <div className="flex flex-wrap gap-2">
      {links.map(({ key, label, Icon, href }, i) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 rounded-full font-semibold transition ${pad} ${
            i === 0
              ? "bg-ink text-bg hover:opacity-90"
              : "bg-surface text-ink ring-1 ring-line hover:ring-line-strong"
          }`}
        >
          <Icon className="size-4" />
          {label}
          <ArrowUpRightIcon className="size-3.5 opacity-60" />
        </a>
      ))}
    </div>
  );
}

/**
 * The app's media on a soft panel in its brand color: a looping video, a GIF or
 * image, a YouTube video, or the app icon. Everything is contained, not
 * cropped, so square icons, tall phone recordings and wide clips all fit.
 */
export function AppVisual({ app, className = "" }) {
  const color = app.color || "#ea580c";
  const media = mediaSrc(app.mediaUrl);
  const kind = mediaKind(app.mediaUrl);
  const poster = mediaSrc(app.posterUrl);

  let content;
  if (kind === "youtube") {
    content = (
      <div className="w-full max-w-xl">
        <YouTubeEmbed id={youtubeId(app.mediaUrl)} title={app.title} />
      </div>
    );
  } else if (kind === "video" && media) {
    content = <AutoVideo src={media} poster={poster} title={app.title} />;
  } else if (kind === "image" && media) {
    // eslint-disable-next-line @next/next/no-img-element -- media can come from any host set in the admin
    content = <img src={media} alt="" loading="lazy" className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl shadow-black/25" />;
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(120% 90% at 50% 0%, ${color}38, ${color}10 60%, transparent), ${color}0d`,
      }}
    >
      {content ? (
        <div className="absolute inset-5 flex items-center justify-center sm:inset-8">{content}</div>
      ) : poster ? (
        // eslint-disable-next-line @next/next/no-img-element -- images come from any host set in the admin
        <img
          src={poster}
          alt=""
          loading="lazy"
          className="max-h-[78%] max-w-[70%] rounded-[22%] object-contain shadow-2xl shadow-black/20"
        />
      ) : (
        <span
          className="flex size-24 items-center justify-center rounded-[28%] text-4xl font-bold text-white shadow-xl"
          style={{ background: color }}
        >
          {app.title.charAt(0)}
        </span>
      )}
    </div>
  );
}

export function AppMeta({ app }) {
  const parts = [app.category, ...appPlatforms(app)].filter(Boolean);
  return (
    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
      <span className="size-2 shrink-0 rounded-full" style={{ background: app.color || "var(--accent)" }} />
      {parts.join(" · ")}
    </p>
  );
}
