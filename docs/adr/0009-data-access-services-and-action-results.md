# Data access, services, and typed action results

Server code is layered: `server/data/*` holds queries with no permission checks; `server/services/*`
holds every rule (Slug policy, URL safety, limits) and takes an `actor` (user, Workspace, role)
whose membership it checks. Services throw `AppError` with a code (`invalid`, `not_found`,
`forbidden`, `conflict`, `limit_exceeded`). One server-action wrapper parses input with zod,
calls the service, returns `{ ok: false, error }` for `AppError`, and rethrows everything else via
`unstable_rethrow` so Next's redirect, notFound and dynamic-rendering signals are never swallowed.
The service layer is the primary test seam (spec #1).

## Considered Options

- **Queries inside actions and components (Linksy):** permission checks drift, and the try/catch
  around them hid Next's DYNAMIC_SERVER_USAGE error.
- **A library such as next-safe-action:** more API than the one wrapper needs.
