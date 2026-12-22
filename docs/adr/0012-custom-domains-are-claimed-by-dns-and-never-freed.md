# Custom Domains are claimed by DNS and never freed

A Workspace adds a custom Domain, then proves it controls it with a TXT record at `_ruka.<host>`
(`ruka-verify=<token>`) and routes it to the host (CNAME for a subdomain, A for an apex). Only a
connected Domain redirects or serves a link in bio; a pending one does nothing.

- **Claims:** an unverified claim can be taken over by another Workspace; the first to verify
  keeps the Domain. A verified Domain can't be added by anyone else.
- **Removing a Domain** marks the row removed instead of deleting it, and retires the Slugs of
  its Links, so ADR 0004 holds: `retired_slugs` still points at the row and a later owner of the
  same host can never reuse those addresses.
- **Deleting an account** retires its Slugs on the shared Domain, then deletes the Workspace with
  its own Domains and their Retired slugs. Whoever owns that host next has to prove DNS control
  again, and the old addresses already stopped working when the records left.
- **The default Domain** for new Links is a flag on `domains` (one per Workspace by a partial
  unique index), not a column on `workspaces`, which would make the two tables refer to each other.
- **Checking** runs from the open Domains page every minute and on "Check now". There's no cron.
  With no Vercel credentials a local stand-in accepts every host, so development works offline.

## Considered Options

- **Delete the row on removal:** simplest, but `retired_slugs` would lose its Domain and the
  addresses could be reissued, which is what ADR 0004 forbids.
- **First claim wins:** someone could block a brand by adding its domain without ever owning it.
- **Background verification job:** steadier, but a cron and a queue for a portfolio project;
  checking while the page is open covers the moment people are actually adding records.
