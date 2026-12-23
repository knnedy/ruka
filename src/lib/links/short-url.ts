/** A Link's full short address; plain http only for local development hosts. */
export const shortUrl = (host: string, slug: string) => `${host.startsWith("localhost") ? "http" : "https"}://${host}/${slug}`;
