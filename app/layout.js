import "./globals.css";

export const metadata = {
  title: "KSR Notes",
  description: "KSR Notes: free biology notes for classes 6 to 10. Open, read and download.",
  manifest: "/manifest.json",
  applicationName: "KSR Notes",
  appleWebApp: { capable: true, title: "KSR Notes", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" }
};
export const viewport = { themeColor: "#143f2c", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Nunito+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
