# Slugs are per Domain, case-insensitive and never reissued

A Slug is unique per Domain, matched without case, and a deleted Link's Slug is kept as a
Retired slug that can never be claimed again. Reissuing freed slugs is how old Bitly links in
brand tweets were hijacked in November 2026; permanence is Ruka's core promise.

## Considered Options

- **Global slugs across all Domains:** simpler lookup, but custom-domain owners could not use
  common words already taken on the shared Domain.
- **Case-sensitive slugs (Bitly):** more namespace, but `Sale` and `sale` would be different
  Links, which confuses people reading links aloud or printing them.
