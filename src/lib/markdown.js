import { Marked } from "marked";

// Notes are written in Markdown in the admin. Only the admin can write them
// (see firestore.rules), so the HTML is trusted and not sanitised further.

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, "")
    .replace(/[^a-z0-9ঀ-৿]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Heading ids, made unique within one note. */
function idMaker() {
  const seen = new Map();
  return (text) => {
    const base = slugify(text) || "section";
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return n ? `${base}-${n}` : base;
  };
}

/**
 * Render a note's Markdown. Returns the HTML and its h2/h3 headings for the
 * table of contents.
 */
export function renderMarkdown(source = "") {
  const nextId = idMaker();
  const headings = [];
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth, text }) {
        const id = nextId(text);
        const inner = this.parser.parseInline(tokens);
        if (depth === 2 || depth === 3) {
          headings.push({ id, depth, text: inner.replace(/<[^>]+>/g, "") });
        }
        return `<h${depth} id="${id}"><a href="#${id}" class="heading-anchor" aria-hidden="true" tabindex="-1">#</a>${inner}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        const external = /^https?:\/\//.test(href);
        const t = title ? ` title="${title}"` : "";
        return external
          ? `<a href="${href}"${t} target="_blank" rel="noopener noreferrer">${inner}</a>`
          : `<a href="${href}"${t}>${inner}</a>`;
      },
    },
  });
  const html = marked.parse(source);
  return { html, headings };
}

/** Minutes to read, at about 220 words a minute. */
export function readingMinutes(source = "") {
  const words = source.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
