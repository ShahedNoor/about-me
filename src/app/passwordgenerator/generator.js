"use client";

import { useState } from "react";

import { buildPassword } from "@/lib/password";

const field =
  "mt-1.5 h-12 w-full rounded-xl border border-line bg-surface px-4 text-base text-ink outline-none transition placeholder:text-muted focus:border-accent";

// Spellcheck stays off because some browsers send checked text to a server.
const privateInput = { type: "text", autoComplete: "off", autoCapitalize: "none", autoCorrect: "off", spellCheck: false };

export function Generator() {
  const [words, setWords] = useState("");
  const [special, setSpecial] = useState("");
  const [number, setNumber] = useState("");
  const [copyState, setCopyState] = useState("idle");

  const password = buildPassword({ words, special, number });
  const ready = Boolean(words.trim() && special && number);

  const update = (set) => (value) => {
    set(value);
    setCopyState("idle");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <div className="mt-8 space-y-5">
      <label className="block text-sm font-medium">
        Words, separated by spaces
        <input
          {...privateInput}
          autoFocus
          className={field}
          placeholder="blue river stone"
          value={words}
          onChange={(e) => update(setWords)(e.target.value)}
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="block text-sm font-medium">
          Special character
          <input
            {...privateInput}
            className={field}
            placeholder="@"
            value={special}
            onChange={(e) => update(setSpecial)(e.target.value.replace(/[\p{L}\p{N}\s]/gu, ""))}
          />
        </label>
        <label className="block text-sm font-medium">
          Number
          <input
            {...privateInput}
            inputMode="numeric"
            className={field}
            placeholder="47"
            value={number}
            onChange={(e) => update(setNumber)(e.target.value.replace(/[^0-9]/g, ""))}
          />
        </label>
      </div>

      <div>
        <p className="text-sm font-medium">Your password</p>
        <output
          className={`mt-1.5 block min-h-14 select-all break-all rounded-xl bg-surface-muted px-4 py-3.5 font-mono text-lg ${
            password ? "text-ink" : "select-none text-muted"
          }`}
        >
          {password || "BlueriverStone@47"}
        </output>
      </div>

      <button
        type="button"
        onClick={copy}
        disabled={!ready}
        className="h-12 w-full rounded-xl bg-accent font-semibold text-on-accent transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {copyState === "copied" ? "Copied" : "Copy password"}
      </button>
      <p role="status" className={copyState === "failed" ? "text-sm text-ink-soft" : "sr-only"}>
        {copyState === "failed" ? "Couldn't copy. Select the password above and copy it yourself." : null}
        {copyState === "copied" ? "Password copied" : null}
      </p>
    </div>
  );
}
