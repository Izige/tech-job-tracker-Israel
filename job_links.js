// Link extraction, duplicate detection and the local job inbox.
// Kept free of WhatsApp/Gemini side effects so it can be unit tested (`npm test`).
import { createHash } from "node:crypto";
import { appendFile } from "node:fs/promises";

export const JOB_INBOX_PATH = process.env.JOB_INBOX_PATH || "./jobs_inbox.jsonl";

// Bare domains written without http(s):// or www. are only treated as links when the
// TLD is a real, common one. This stops text such as "Node.js" or "B.Sc" from
// becoming https://node.js / https://b.sc.
const BARE_DOMAIN_TLDS = new Set([
  "com", "io", "il", "net", "org", "ai", "app", "dev", "co", "me", "link", "jobs", "tech", "info", "ly"
]);

// Links that appear in many unrelated posts (app stores, sign-up or upsell pages,
// link shorteners' home pages). They never identify a specific job.
const BOILERPLATE_LINK_PATTERNS = [
  /^https:\/\/(apps\.apple\.com|play\.google\.com)\//,
  /^https:\/\/[^/]+\/?(\?.*)?$/, // a site's home page
  /\/(register|signup|sign-up|login|upgrade|pricing|download)(\/|$|\?)/,
  /^https:\/\/(chat\.whatsapp\.com|wa\.me|t\.me)\//,
  /setmore\.com\//
];

export function extractNormalizedLinks(messageText) {
  const candidates = String(messageText || "").match(
    /(?:https?:\/\/|www\.)[^\s<>"']+|\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s<>"']*)?/gi
  ) || [];

  return [...new Set(candidates.map((candidate) => {
    const trimmed = candidate.replace(/[.,!?;:)}\]*_]+$/, "");
    const explicit = /^(https?:\/\/|www\.)/i.test(trimmed);
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const url = new URL(withProtocol);
      if (!explicit) {
        const tld = url.hostname.split(".").pop().toLowerCase();
        if (!BARE_DOMAIN_TLDS.has(tld)) return null;
      }
      const query = [...url.searchParams.entries()]
        .filter(([key]) => !key.toLowerCase().startsWith("utm_"))
        .sort(([keyA, valueA], [keyB, valueB]) =>
          keyA.localeCompare(keyB) || valueA.localeCompare(valueB)
        );
      const pathname = url.pathname.replace(/\/+$/, "");
      const search = new URLSearchParams(query).toString();
      return `${url.origin}${pathname}${search ? `?${search}` : ""}`.toLowerCase();
    } catch {
      return null;
    }
  }).filter(Boolean))];
}

export function isBoilerplateLink(link) {
  return BOILERPLATE_LINK_PATTERNS.some((pattern) => pattern.test(link));
}

/** Links that can identify a specific job posting. */
export function jobLinksOf(links) {
  return links.filter((link) => !isBoilerplateLink(link));
}

/** Fingerprint for messages with no job link, so re-posted text is still de-duplicated. */
export function textFingerprint(messageText) {
  const normalized = String(messageText || "")
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  return `text:${createHash("sha256").update(normalized).digest("hex").slice(0, 16)}`;
}

/**
 * Keys used to remember a forwarded message. A message with job links is a duplicate
 * only when ALL of its job links were already sent; a message without job links is
 * matched by its text.
 */
export function dedupeKeys(messageText) {
  const jobLinks = jobLinksOf(extractNormalizedLinks(messageText));
  return jobLinks.length ? jobLinks : [textFingerprint(messageText)];
}

export function isDuplicate(messageText, sentKeys) {
  const keys = dedupeKeys(messageText);
  return keys.every((key) => sentKeys.has(key));
}

function guessTitle(messageText) {
  const firstLine = String(messageText || "")
    .split("\n")
    .map((line) => line.replace(/[*_~`#>]+/g, "").replace(/\p{Extended_Pictographic}/gu, "").trim())
    .find((line) => line.length >= 3) || "WhatsApp job post";
  return firstLine.slice(0, 120);
}

/** One JSONL record per message, in the format `job_agent.py import` reads. */
export function buildInboxRecord({ messageText, groupName, date, forwarded }) {
  const jobLinks = jobLinksOf(extractNormalizedLinks(messageText));
  const url = jobLinks[0] || "";
  const idSource = url || textFingerprint(messageText);
  return {
    hash: createHash("sha256").update(`wa::${idSource}`).digest("hex").slice(0, 16),
    source: "whatsapp",
    company: "",
    title: guessTitle(messageText),
    url,
    links: jobLinks,
    text: messageText,
    group: groupName || "",
    discovered_at: new Date().toISOString(),
    message_date: date || "",
    forwarded,
    note: forwarded === false
      ? "Gemini: not forwarded"
      : forwarded === null ? "Gemini error: not classified" : ""
  };
}

export async function appendToInbox(record, path = JOB_INBOX_PATH) {
  await appendFile(path, `${JSON.stringify(record)}\n`, "utf8");
}
