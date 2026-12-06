import { Inter } from "next/font/google";

import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  metadataBase: new URL("https://www.shahednoor.me"),
  title: {
    default: "Shahed Noor · Flutter Developer",
    template: "%s · Shahed Noor",
  },
  description:
    "Shahed Noor builds cross-platform apps with Flutter for phone, desktop and web. See the apps, the stack and how to get in touch.",
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Shahed Noor",
    images: ["/images/shahed_noor.png"],
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
  ],
};

// Sets the theme before the first paint so there's no flash: the saved choice, else the system's.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='dark'&&t!=='light'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t)}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
