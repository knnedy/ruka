// Second-level suffixes where the registrable domain has three labels (amina.co.ke). Not the full
// public suffix list: it only decides how DNS record names are shown.
const TWO_LEVEL = new Set(["co.ke", "or.ke", "ac.ke", "go.ke", "ne.ke", "me.ke", "sc.ke", "info.ke", "co.uk", "org.uk", "ac.uk", "com.au", "net.au", "org.au", "co.za", "org.za", "com.ng", "org.ng", "co.tz", "or.tz", "co.ug", "or.ug", "com.gh", "co.in", "com.br", "co.jp", "co.nz", "com.mx"]);

const LABEL = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/;

export type HostnameCheck = { ok: true; hostname: string } | { ok: false; message: string };

/** Turns what someone typed into a bare lowercase hostname, or says why it isn't one. */
export function normalizeHostname(input: string, blocked: string[] = []): HostnameCheck {
  const text = input.trim().toLowerCase();
  if (!text) return { ok: false, message: "Type a domain, like go.yourname.com." };
  let host: string;
  try {
    host = new URL(/^[a-z][a-z0-9+.-]*:\/\//.test(text) ? text : `https://${text}`).hostname.replace(/\.$/, "");
  } catch {
    return { ok: false, message: "That doesn't look like a domain yet." };
  }
  const labels = host.split(".");
  if (host.length > 253 || labels.length < 2 || !labels.every((l) => LABEL.test(l)) || !/^[a-z]{2,63}$|^xn--[a-z0-9-]+$/.test(labels.at(-1) ?? "")) {
    return { ok: false, message: "That doesn't look like a domain yet." };
  }
  for (const b of blocked.map((x) => x.toLowerCase().split(":")[0])) {
    if (host === b || host.endsWith(`.${b}`)) return { ok: false, message: "That's Ruka's own domain. Use one you own." };
  }
  return { ok: true, hostname: host };
}

/** The domain you buy (amina.co.ke) and the part in front of it (go), for showing DNS records. */
export function splitHostname(hostname: string) {
  const labels = hostname.split(".");
  const n = TWO_LEVEL.has(labels.slice(-2).join(".")) ? 3 : 2;
  return { registrable: labels.slice(-n).join("."), sub: labels.slice(0, -n).join(".") };
}

export type DnsRecord = { type: "A" | "CNAME" | "TXT"; name: string; value: string };

/** The records to add at the registrar: one that sends traffic to Ruka, one that proves ownership. */
export function domainRecords(hostname: string, token: string, target: { cname: string; ip: string }): DnsRecord[] {
  const { sub } = splitHostname(hostname);
  return [
    sub ? { type: "CNAME", name: sub, value: target.cname } : { type: "A", name: "@", value: target.ip },
    { type: "TXT", name: sub ? `_ruka.${sub}` : "_ruka", value: `ruka-verify=${token}` },
  ];
}
