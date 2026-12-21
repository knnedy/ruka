import "server-only";

type Category = "direct" | "search" | "social" | "email" | "ai" | "other";

const HOSTS: Record<Exclude<Category, "direct" | "other">, string[]> = {
  ai: [
    "chatgpt.com", "chat.openai.com", "perplexity.ai", "claude.ai", "gemini.google.com",
    "copilot.microsoft.com", "poe.com", "you.com", "meta.ai", "grok.com", "chat.deepseek.com",
    "chat.mistral.ai", "phind.com",
  ],
  email: [
    "mail.google.com", "outlook.live.com", "outlook.office.com", "outlook.office365.com",
    "mail.yahoo.com", "mail.proton.me", "mail.aol.com", "mail.zoho.com", "icloud.com",
  ],
  search: [
    "google.com", "bing.com", "duckduckgo.com", "search.yahoo.com", "yahoo.com", "baidu.com",
    "yandex.ru", "yandex.com", "ecosia.org", "search.brave.com", "startpage.com", "kagi.com", "naver.com",
  ],
  social: [
    "facebook.com", "instagram.com", "t.co", "x.com", "twitter.com", "linkedin.com", "lnkd.in",
    "reddit.com", "tiktok.com", "youtube.com", "pinterest.com", "threads.net", "threads.com",
    "bsky.app", "discord.com", "whatsapp.com", "web.whatsapp.com", "t.me", "telegram.org",
    "snapchat.com", "tumblr.com", "news.ycombinator.com", "mastodon.social", "messenger.com",
  ],
};

function matches(host: string, list: string[]) {
  return list.some((h) => host === h || host.endsWith(`.${h}`) || host.startsWith(`${h}.`));
}

// Order matters: mail.google.com is email, not search; gemini.google.com is AI.
export function categorizeReferrer(referer: string | null, utmSource: string | null) {
  let host: string | null = null;
  if (referer) {
    try {
      host = new URL(referer).hostname.toLowerCase();
    } catch {
      host = null;
    }
  }
  const source = utmSource?.toLowerCase() ?? "";
  for (const category of ["ai", "email", "search", "social"] as const) {
    if (host && matches(host, HOSTS[category])) return { host, category };
  }
  if (source && matches(source, HOSTS.ai)) return { host, category: "ai" as const };
  return { host, category: (host ? "other" : "direct") as Category };
}
