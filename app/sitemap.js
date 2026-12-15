const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://ksr-notes.vercel.app";
export default function sitemap() {
  return [{ url: SITE, lastModified: new Date(), changeFrequency: "weekly", priority: 1 }];
}
