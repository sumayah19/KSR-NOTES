import "./globals.css";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://ksr-notes.vercel.app";
const DESC = "KSR Notes: free biology notes for classes 6, 7, 8, 9 and 10. Read online or download PDF notes shared by a government school biology teacher.";

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: "KSR Notes | Biology Notes for Classes 6 to 10", template: "%s | KSR Notes" },
  description: DESC,
  keywords: ["KSR Notes", "KSR biology notes", "biology notes class 6", "biology notes class 7", "biology notes class 8", "biology notes class 9", "biology notes class 10", "free biology notes", "school biology notes PDF"],
  alternates: { canonical: "/" },
  applicationName: "KSR Notes",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, title: "KSR Notes", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
  openGraph: { title: "KSR Notes", description: DESC, url: SITE, siteName: "KSR Notes", type: "website", locale: "en_IN" },
  twitter: { card: "summary", title: "KSR Notes", description: DESC },
  robots: { index: true, follow: true },
  verification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION } : undefined
};
export const viewport = { themeColor: "#143f2c", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "KSR Notes",
    alternateName: ["KSR Biology Notes", "ksr notes"],
    url: SITE,
    description: DESC,
    inLanguage: "en-IN"
  };
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Nunito+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
