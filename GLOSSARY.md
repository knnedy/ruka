# Ruka

Ruka is a link platform: short links, QR codes and bio pages on the user's own domain, with
analytics that never store who clicked.

## Tenancy

**Workspace**:
The owner of every **Link**, **Domain**, bio page and its analytics. Each user gets a personal
**Workspace** on sign-up.
_Avoid_: Account, organization, team, tenant

**Member**:
A user's membership in a **Workspace**.
_Avoid_: Seat, collaborator

## Links

**Link**:
A short address on a **Domain** that redirects to a **Destination**. It keeps redirecting for as
long as Ruka exists, whatever the **Workspace**'s plan.
_Avoid_: Short URL, short link, URL, redirect

**Destination**:
The long URL a **Link** sends visitors to. It can be edited without changing the **Link**.
_Avoid_: Original URL, target, long URL

**Domain**:
The host a **Link** lives on: Ruka's shared short domain or a custom domain connected by a
**Workspace**.
_Avoid_: Hostname, branded domain

**Default domain**:
The **Domain** a **Workspace**'s new **Links** go on: the shared one, or a connected custom one.
Changing it never moves existing **Links**.

**Slug**:
The path that identifies a **Link** on its **Domain**, unique per **Domain** and matched without
regard to case.
_Avoid_: Back-half, alias, short code, key

**Retired slug**:
A **Slug** whose **Link** was deleted. It stays reserved on its **Domain** forever and is never
given to another **Link**.
_Avoid_: Freed slug, released slug

**Click**:
A human visit to a **Link** that was redirected to its **Destination**.
_Avoid_: Hit, visit, tap, scan

## QR codes

**Static QR code**:
A QR code that encodes the **Destination** directly. It works forever without Ruka and produces
no analytics.
_Avoid_: Free QR, plain QR

**Dynamic QR code**:
A QR code that encodes a **Link**, so its **Destination** can change and its scans are counted.
_Avoid_: Smart QR, tracked QR

## Pages

**Page**:
A public page owned by a **Workspace** that presents **Blocks**, reached at `/@` plus its
**Handle** on the shared **Domain** or at the root of a custom **Domain**. In the interface the
section is called "Link in bio" (decided 2026-12-22); code and docs keep **Page**.
_Avoid_: Profile, bio link, landing page, Linktree

**Handle**:
The unique name in a **Page**'s address on the shared **Domain**.
_Avoid_: Username, page slug

**Block**:
One item on a **Page**: a **Link** button, heading, text, social icons, embed or image.
_Avoid_: Card, item, widget, section

**Theme**:
The complete visual style of a **Page**: colours, background, button style, font and shape.
_Avoid_: Skin, template, customization

**Page view**:
A human visit to a **Page**.
_Avoid_: Profile view, impression
