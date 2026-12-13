import { listArticles } from "@/lib/posts-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://dentpoisk.ru").replace(/\/$/, "");

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inlineMarkdown(value: string) {
  return escapeHtml(value)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2">$1</a>'
    )
    .replace(
      /(https?:\/\/[^\s<]+)/g,
      '<a href="$1">$1</a>'
    );
}

function markdownToHtml(markdown: string) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  const blocks: string[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push("<p>" + paragraph.map(inlineMarkdown).join("<br>") + "</p>");
      paragraph = [];
    }
  };

  const flushList = () => {
    if (list.length) {
      blocks.push("<ul>" + list.map((item) => "<li>" + inlineMarkdown(item) + "</li>").join("") + "</ul>");
      list = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (line.startsWith("## ")) {
      flushParagraph();
      flushList();
      blocks.push("<h2>" + inlineMarkdown(line.slice(3)) + "</h2>");
      continue;
    }

    if (line.startsWith("# ")) {
      flushParagraph();
      flushList();
      blocks.push("<h2>" + inlineMarkdown(line.slice(2)) + "</h2>");
      continue;
    }

    if (line.startsWith("> ")) {
      flushParagraph();
      flushList();
      blocks.push("<blockquote>" + inlineMarkdown(line.slice(2)) + "</blockquote>");
      continue;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      flushParagraph();
      list.push(line.slice(2));
      continue;
    }

    flushList();
    paragraph.push(line);
  }

  flushParagraph();
  flushList();

  return blocks.join("\n");
}

export async function GET() {
  try {
    const articles = await listArticles(true);
    const items = articles
      .map((article) => {
        const articleUrl = `${siteUrl}/publikacii/${encodeURIComponent(article.slug)}`;
        const coverUrl = article.has_cover
          ? `${siteUrl}/api/articles/${encodeURIComponent(article.slug)}/image`
          : null;
        const body = [
          coverUrl
            ? `<p><img src="${coverUrl}" alt="${escapeHtml(article.title)}"></p>`
            : "",
          markdownToHtml(article.content),
          `<p><a href="${articleUrl}">Читать полностью на DentPoisk</a></p>`,
        ]
          .filter(Boolean)
          .join("\n");
        const dateValue = new Date(article.created_at);
        const pubDate = Number.isNaN(dateValue.getTime())
          ? new Date().toUTCString()
          : dateValue.toUTCString();

        return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(articleUrl)}</link>
      <guid isPermaLink="true">${escapeXml(articleUrl)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(article.excerpt || article.title)}</description>
      <content:encoded><![CDATA[${body.replace(/]]>/g, "]]]]><![CDATA[>")}]]></content:encoded>
      ${coverUrl ? `<enclosure url="${escapeXml(coverUrl)}" type="image/jpeg" />` : ""}
    </item>`;
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>DentPoisk — стоматологии России</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>Полезные статьи о здоровье зубов, стоматологии и уходе за улыбкой.</description>
    <language>ru</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <generator>DentPoisk</generator>
${items}
  </channel>
</rss>`;

    return new Response(xml, {
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch {
    return new Response("RSS feed is temporarily unavailable", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
