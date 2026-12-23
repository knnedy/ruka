import "server-only";
import { isbot } from "isbot";

// Link previews, scanners, monitors and AI agents that isbot may miss.
const EXTRA_BOT_TOKENS =
  /slackbot|facebookexternalhit|facebookcatalog|meta-externalagent|discordbot|twitterbot|linkedinbot|telegrambot|whatsapp|skypeuripreview|microsoftpreview|bingpreview|google-inspectiontool|headlesschrome|prerender|uptimerobot|pingdom|statuscake|gptbot|chatgpt-user|oai-searchbot|perplexity|claudebot|claude-user|claude-searchbot|applebot|bytespider|amazonbot|iframely|embedly|redditbot|pinterestbot|vkshare|url preview|link preview/i;

// Returns why a request looks automated, or null for a person. Datacenter IP ranges: not yet.
export function botReason(method: string, headers: Headers): string | null {
  if (method === "HEAD") return "head_request";
  const purpose = headers.get("sec-purpose") ?? headers.get("purpose") ?? "";
  if (/prefetch|prerender/i.test(purpose)) return "prefetch";
  const userAgent = headers.get("user-agent") ?? "";
  if (!userAgent.trim()) return "empty_user_agent";
  if (EXTRA_BOT_TOKENS.test(userAgent)) return "known_agent";
  if (isbot(userAgent)) return "user_agent";
  return null;
}
