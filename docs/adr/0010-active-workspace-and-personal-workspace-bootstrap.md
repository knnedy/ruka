# Active Workspace cookie and an idempotent personal Workspace

The active Workspace is a cookie holding its ID, validated against the user's memberships on every
request, defaulting to their first membership. A personal Workspace is created by an idempotent
`ensurePersonalWorkspace(userId)`, called from Better Auth's `user.create.after` hook and again
by `requireMember()` when a signed-in user has none. Better Auth runs after-hooks once its
transaction has committed, so sign-up and Workspace creation cannot share one transaction.

## Considered Options

- **A column on Better Auth's session:** ties tenancy to the auth library's schema and is lost
  on every new session.
- **Create only in the hook:** a failure after commit leaves a user with no Workspace forever.
