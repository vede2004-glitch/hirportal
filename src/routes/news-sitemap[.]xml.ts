import { createFileRoute } from "@tanstack/react-router";
import { news, normalizeNewsList } from "@/lib/news";
import { newsSlug } from "@/lib/news-slug";
import { NYELV, ORSZAG, SITE_ORIGIN } from "@/lib/domains";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Google News sitemap: csak az utolsó 48 óra cikkei, legfeljebb 1000 (a Google előírása).
export const Route = createFileRoute("/news-sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { fetchRepoNewsText } = await import("@/lib/news-source.server");
        const liveText = await fetchRepoNewsText().catch(() => null);
        let current = news;
        if (liveText) {
          try {
            current = normalizeNewsList(JSON.parse(liveText));
          } catch {
            // marad a beépített lista
          }
        }
        const hatar = Date.now() / 1000 - 48 * 3600;
        const entries = current
          .filter((n) => n.is_synthesized && (n.published_at ?? 0) >= hatar)
          .sort((a, b) => (b.published_at ?? 0) - (a.published_at ?? 0))
          .slice(0, 1000)
          .map((n) => `  <url>
    <loc>${esc(`${SITE_ORIGIN}/hir/${encodeURIComponent(newsSlug(n))}`)}</loc>
    <news:news>
      <news:publication><news:name>${esc(ORSZAG.nev)}</news:name><news:language>${NYELV}</news:language></news:publication>
      <news:publication_date>${new Date((n.published_at ?? 0) * 1000).toISOString()}</news:publication_date>
      <news:title>${esc(n.title.replace(/\*\*/g, ""))}</news:title>
    </news:news>
  </url>`);
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n${entries.join("\n")}\n</urlset>`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=600" },
        });
      },
    },
  },
});
