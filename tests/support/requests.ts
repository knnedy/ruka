export const UA = {
  chromeMac:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
  iphoneSafari:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  slackbot: "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
  facebook: "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  chatgptUser: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
  headless:
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/141.0.0.0 Safari/537.36",
};

export const VISITOR_IP = "203.0.113.7";

// A request as the redirect route receives it on Vercel.
export function visit(options: {
  path?: string;
  method?: string;
  userAgent?: string;
  ip?: string;
  headers?: Record<string, string>;
} = {}) {
  const headers = new Headers({
    host: "ruka.test",
    "user-agent": options.userAgent ?? UA.chromeMac,
    "x-forwarded-for": `${options.ip ?? VISITOR_IP}, 10.0.0.1`,
    ...options.headers,
  });
  return { method: options.method ?? "GET", url: `https://ruka.test${options.path ?? "/promo"}`, headers };
}
