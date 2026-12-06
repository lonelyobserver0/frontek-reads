# Frontek Reads

A minimal, **client‑side RSS/Atom reader**. Search and subscribe to the sites you
like, and read their latest articles in one aggregated feed — right inside the app.

**No accounts. No server storage. No tracking.** Your subscriptions, a small article
cache and your settings all live in your browser's `localStorage`. Nothing about you
is stored anywhere else.

It's a static site: plain HTML, CSS and vanilla JavaScript — no build step, no
framework, no runtime dependencies.

## Features

- **Discover** — search the web for feeds by name or topic (results come from the
  Feedly search API), **or paste any site / feed URL**. If you paste a page instead of
  a feed, the app auto‑discovers the feed (`<link rel="alternate">`, feed‑looking
  links, then common paths like `/feed`, `/rss`, `/atom.xml`, …). A built‑in catalog of
  ~45 popular feeds is used for suggestions and as an offline fallback.
- **Aggregated home** — the latest articles from every subscription, newest first,
  with a per‑source filter and **thumbnail previews** pulled from the feed.
- **Favorites & Read later** — heart or bookmark any article; it's saved in full so it
  stays readable even after the feed cache expires. Two dedicated views list them.
- **In‑site reader (hybrid)** — click an article to read it *inside the app* instead
  of leaving. It shows the feed's content immediately; if the feed only ships an
  excerpt, it tries to fetch and extract the **full article** (readability‑style)
  from the original page. `Ctrl/Cmd+click` a title still opens the original in a new
  tab, and there's always an "open original" link.
- **Multilingual** — the whole UI is available in **English, Italian, Spanish and
  French**, auto‑selected from your browser language and overridable in Settings.
- **Adjustable text size** — scale the whole app (and the reader) from 80 % to 180 %.
- **Clean content** — boilerplate is stripped: "continue reading" links, related /
  share boxes, newsletter widgets and affiliate/tracking links.
- **XSS‑safe** — all feed and page HTML is run through an allow‑list sanitizer before
  display (no `script`, `iframe`, `on*` handlers or `javascript:` URLs).
- **Own your data** — export / import your subscriptions as **OPML** or **JSON** for
  backup and portability.

## How it works

Everything runs in the browser. Data is kept under three `localStorage` keys:

| Key             | Contents                                                              |
| --------------- | --------------------------------------------------------------------- |
| `frss.subs`     | your subscriptions `[{ title, feed, site }]`                          |
| `frss.settings` | CORS proxy template, language, text‑size scale                        |
| `frss.cache`    | a small article cache (≤ 20 items/feed, 15‑min TTL)                   |
| `frss.saved`    | favorites & read‑later articles, stored in full so they survive cache |

### The CORS proxy

Browsers can't `fetch` most third‑party feeds directly — the sites don't send CORS
headers. So feed requests go through a **CORS proxy**: a service that fetches the feed
URL and re‑serves it with permissive CORS headers. The proxy only ever sees the feed
URL being requested.

The proxy is configurable in **Settings**, using `{url}` as the placeholder for the
(encoded) feed address. Out of the box the app is set up for a **same‑origin proxy**
at `/proxy?url={url}` (`proxy/server.js`, hosted next to the app). Public proxies
(allorigins.win, codetabs.com) are **off by default**: they would receive the visitor's IP
and the addresses they fetch. When a feed or a full article can't be fetched, the error
explains this and offers a one‑click **Use public proxies**, which turns them on as a
backup and retries just what failed. The same switch is in Settings.

You have two options:

- **Just use a public proxy** — open Settings and set the proxy to a public one such as
  `https://api.allorigins.win/raw?url={url}`. Zero infrastructure, but public proxies
  can be slow or intermittently unavailable.
- **Host your own** (recommended for reliability & privacy) — run any tiny stateless
  service that accepts `GET /proxy?url=<encoded>` and streams the target back with an
  `Access-Control-Allow-Origin: *` header, then point Settings at it. A ~90‑line
  Node/Deno/Worker script is enough; keep it behind the same origin as the app so no
  external service is involved at all.

> Note: some sites (paywalls, anti‑bot protection) return `403` to any server‑side
> fetch. For those the reader shows the cleaned feed excerpt plus an "open original"
> link — full extraction isn't possible without a real browser.

### Feed search & privacy

Discover's search box queries the **Feedly search API** to find feeds across the web
(the request is routed through the same CORS proxy). This is the only case where
something you type leaves the app: **your search terms are sent to Feedly.** Everything
else — subscriptions, favorites, reading — stays in your browser. The in‑app search box
says so explicitly. If the search fails or returns nothing, the app falls back to the
built‑in catalog.

## Project layout

```
.
├── index.html            # the whole UI (Home + Discover + reader + settings)
├── css/style.css         # styles, responsive, self‑contained
├── js/app.js             # all logic: storage, fetch, parse, sanitize, reader, OPML
├── robots.txt
├── sitemap.xml
└── assets/
    ├── favicon.svg
    ├── og-image.svg      # social preview (1200×630)
    └── catalog.json      # the curated, searchable feed directory
```

## Run it locally

It's fully static, but it must be served over HTTP (not opened as a `file://`), because
the catalog is loaded via `fetch`:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

Locally there is no same‑origin `/proxy`: start the proxy with `node proxy/server.js`
(it listens on `127.0.0.1:8787`) and set the proxy in Settings to
`http://127.0.0.1:8787/proxy?url={url}`.

## Customize

- **Add feeds to the catalog** — edit `assets/catalog.json`:
  ```json
  { "title": "Example", "site": "https://example.com", "feed": "https://example.com/feed", "category": "Tech" }
  ```
- **Colors** — tweak the CSS custom properties in the `:root` block of `css/style.css`.

## License

No license yet — all rights reserved. If you'd like to reuse this, please get in touch.
