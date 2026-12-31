import { Generator } from "./generator";

export const metadata = {
  title: "Password generator",
  description: "Turn your own words, a special character and a number into a password. Runs entirely in your browser.",
  alternates: { canonical: "/passwordgenerator" },
};

export default function PasswordGeneratorPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Password generator</h1>
      <p className="mt-2 text-ink-soft">Your words, a special character and a number, joined into one password.</p>
      <Generator />
      <p className="mt-6 text-sm text-muted">
        Made in your browser. Nothing you type is sent or saved. By{" "}
        {/* Absolute, because on the subdomain "/" is this page. */}
        <a href="https://www.shahednoor.me" className="text-ink-soft underline underline-offset-2 hover:text-ink">
          Shahed Noor
        </a>
      </p>
    </main>
  );
}
