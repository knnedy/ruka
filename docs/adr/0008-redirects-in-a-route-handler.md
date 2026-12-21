# Redirects run in a root route handler, not the proxy

A Link is resolved by a root `[slug]` route handler (`GET` and `HEAD`) that does one indexed
lookup and returns a plain `Response` with the exact 301 or 302, then records the Click with
`after()`. App routes always win over the dynamic segment, and reserved Slugs prevent the reverse.
Expired, password, warning and blocked Links send visitors to pages nested under the Link
(`/abc/unlock`, `/abc/expired`, `/abc/warning`, `/abc/blocked`), which re-check the Link's state.
`/abc+` and `/@handle` are `next.config` rewrites to `/inspect/abc` and `/p/handle`.

## Considered Options

- **Resolve in the proxy (Dub's approach):** Next 16's docs say the proxy may be deployed apart
  from the app and must not rely on shared modules or globals, which rules out the shared pool.
- **A `[slug]` page calling `redirect()`:** renders through React for every Click and can only
  emit 307/308.
