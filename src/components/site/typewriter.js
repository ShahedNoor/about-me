"use client";

import { useEffect, useState } from "react";

const TYPE_MS = 75;
const DELETE_MS = 40;
const HOLD_MS = 1800;
const GAP_MS = 350;

/**
 * Types each word, holds it, deletes it and moves to the next, forever.
 * The first word is rendered in full on the server so the line is never empty;
 * screen readers get the whole list once instead of the animation.
 */
export function Typewriter({ words, className = "" }) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(words[0] ?? "");
  const [deleting, setDeleting] = useState(false);
  const key = words.join("|");

  useEffect(() => {
    if (words.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const word = words[index % words.length];
    let delay;
    let step;
    if (!deleting && text === word) {
      delay = HOLD_MS;
      step = () => setDeleting(true);
    } else if (deleting && text === "") {
      delay = GAP_MS;
      step = () => {
        setDeleting(false);
        setIndex((i) => (i + 1) % words.length);
      };
    } else {
      delay = deleting ? DELETE_MS : TYPE_MS;
      step = () => setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1));
    }
    const t = setTimeout(step, delay);
    return () => clearTimeout(t);
    // `key` stands in for `words`, which is a new array on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, index, text, deleting]);

  return (
    <span className={className}>
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden>
        {text}
        <span className="caret" />
      </span>
    </span>
  );
}
