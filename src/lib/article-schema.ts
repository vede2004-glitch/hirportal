import type { NewsItem } from "@/lib/news";
import { newsSlug } from "@/lib/news-slug";

import { NYELV, ORSZAG, SITE_ORIGIN, t } from "@/lib/domains";

export const SITE_URL = SITE_ORIGIN;

const plain = (text: string) => text.replace(/\*\*(.+?)\*\*/g, "$1");

export function articleSchema(item: NewsItem, image: string | null) {
  const url = `${SITE_URL}/hir/${newsSlug(item)}`;
  const published = item.published_at ? new Date(item.published_at * 1000) : null;
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: plain(item.title),
    description: plain(item.lead),
    articleBody: plain(item.content),
    articleSection: t(item.category),
    inLanguage: NYELV,
    ...(published && Number.isFinite(published.getTime()) ? { datePublished: published.toISOString() } : {}),
    ...(image?.startsWith("https://") ? { image: [image] } : {}),
    author: { "@type": "Organization", name: ORSZAG.nev, url: SITE_URL },
    publisher: { "@type": "Organization", name: ORSZAG.nev, url: SITE_URL, logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` } },
    ...(item.tags?.length ? { keywords: item.tags.join(", ") } : {}),
    citation: item.sources.filter((source) => /^https?:\/\//.test(source.link)).map((source) => ({
      "@type": "CreativeWork",
      name: source.title,
      url: source.link,
      publisher: { "@type": "Organization", name: source.source },
    })),
  };
}

export function breadcrumbSchema(item: NewsItem) {
  const url = `${SITE_URL}/hir/${newsSlug(item)}`;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t("Főoldal"), item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: t("Összes hír"), item: `${SITE_URL}/osszes` },
      { "@type": "ListItem", position: 3, name: plain(item.title), item: url },
    ],
  };
}

/** Escape HTML delimiters so article text cannot terminate the metadata script. */
export function serializeArticleSchema(schema: Record<string, unknown>) {
  return JSON.stringify(schema).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}