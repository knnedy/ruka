import "server-only";

// Apps that fetch a link to draw its preview card. Real visitors never match.
const PREVIEW_FETCHERS =
  /slackbot-linkexpanding|slack-imgproxy|facebookexternalhit|facebookcatalog|twitterbot|linkedinbot|telegrambot|whatsapp|discordbot|skypeuripreview|microsoftpreview|iframely|embedly|redditbot|pinterestbot|vkshare|applebot|google-pagerenderer/i;

export function isPreviewFetcher(userAgent: string | null) {
  return Boolean(userAgent && PREVIEW_FETCHERS.test(userAgent));
}

function escape(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

/** A tiny page with the Link's own preview tags, for preview fetchers only. */
export function socialPreviewHtml(p: { title: string | null; description: string | null; shortUrl: string; destination: string }) {
  const title = escape(p.title ?? p.shortUrl);
  const tags = [
    `<meta property="og:title" content="${title}">`,
    p.description ? `<meta property="og:description" content="${escape(p.description)}">` : "",
    `<meta property="og:url" content="${escape(p.shortUrl)}">`,
    `<meta property="og:type" content="website">`,
    `<meta name="twitter:card" content="summary">`,
    `<meta name="twitter:title" content="${title}">`,
    p.description ? `<meta name="twitter:description" content="${escape(p.description)}">` : "",
    `<meta http-equiv="refresh" content="0;url=${escape(p.destination)}">`,
  ].filter(Boolean);
  return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>${tags.join("")}<meta name="robots" content="noindex"></head><body><a href="${escape(p.destination)}">${title}</a></body></html>`;
}
