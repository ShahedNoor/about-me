import { Geist, Geist_Mono } from "next/font/google";

import { Spotlight } from "@/components/site/spotlight";
import "./globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-inter" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono-face", weight: ["400", "500", "600", "700"] });

export const metadata = {
  metadataBase: new URL("https://www.shahednoor.me"),
  title: {
    default: "Shahed Noor · Flutter Developer",
    template: "%s · Shahed Noor",
  },
  description:
    "Shahed Noor builds cross-platform apps with Flutter for phone, desktop and web. Apps, notes and how to get in touch.",
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Shahed Noor",
    images: ["/images/shahed_noor.png"],
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

// Runs before the first paint, so there's no flash. Until the visitor picks a
// theme with the toggle, the site follows the device, live: switching the
// device to dark switches the open page too.
const themeScript = `(function(){try{
var d=document.documentElement,m=matchMedia('(prefers-color-scheme: dark)');
function saved(){var t=localStorage.getItem('theme');return t==='dark'||t==='light'?t:null}
function apply(){d.setAttribute('data-theme',saved()||(m.matches?'dark':'light'))}
apply();
m.addEventListener('change',function(){if(!saved())apply()});
}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        <Spotlight />
      </body>
    </html>
  );
}
