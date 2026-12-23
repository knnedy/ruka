import "server-only";
import { env } from "@/lib/env";

export type Location = { country: string | null; region: string | null; city: string | null };

function decode(value: string | null) {
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

// Country, region and city only: coordinates and postcodes are never read (ADR 0002).
export function locationFrom(headers: Headers): Location {
  const country = headers.get("x-vercel-ip-country");
  if (country) {
    return {
      country,
      region: decode(headers.get("x-vercel-ip-country-region")),
      city: decode(headers.get("x-vercel-ip-city")),
    };
  }
  if (env.DEV_FAKE_GEO && env.NODE_ENV !== "production") {
    const [fakeCountry = null, region = null, city = null] = env.DEV_FAKE_GEO.split("/");
    return { country: fakeCountry, region, city };
  }
  return { country: null, region: null, city: null };
}
