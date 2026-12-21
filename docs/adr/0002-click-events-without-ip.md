# Click events without IP addresses, plus daily rollups

Each click is stored as an event with coarse location, device, referrer host, UTM, a bot flag and
a visitor key rotated daily, but never an IP address; daily rollups serve the charts. Events are
kept 13 months and rollups 25 months, inside the CNIL audience-measurement limits.

## Considered Options

- **Aggregates only (Kutt's approach):** most private, but no filtering or per-dimension
  breakdowns, which the research shows users want on free plans.
- **Raw IP with truncation (Shlink, Short.io):** rejected; every competitor storing IPs is the
  gap Ruka exists to close.
