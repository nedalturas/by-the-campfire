# By the Campfire

[![Netlify Status](https://api.netlify.com/api/v1/badges/8f25a8d0-1cce-4533-95c1-aa66ea56b22d/deploy-status)](https://app.netlify.com/projects/by-the-campfire/deploys)

<img width="1376" height="768" alt="By the Campfire" src="./src/images/metaimage-monoline.jpg" />

A multi-authored collection of literature, stories, poems, and reflections written by a close-knit group of friends under pen names.

Live site: [by-the-campfire.netlify.app](https://by-the-campfire.netlify.app)

---

## Features

- **Static site powered by Eleventy (11ty)** with Nunjucks layouts, Liquid Markdown posts, and tag/archive filtering.
- **Interactive Campfire theme** — toggle between light parchment and dark fireside modes (saved in `localStorage`, with matching favicon and theme color).
- **Daily Inspiration Quote** fetched at build time from `dummyjson.com`, with a built-in fallback if the request fails.
- **Role-based Decap CMS (`/admin/`)** with editorial workflow (`Draft` → `In Review` → `Ready` → `Published`) for:
  - **Literature** (`src/posts/`)
  - **Documentation** (`src/docs/`, with Mermaid flowchart support)
  - **Announcements** (`src/announcements/`, with pinnable banner options)
  - **Site Settings** (`src/_data/banner.json`)
- **Discord Editorial Notifications** via Netlify Function triggered by Decap CMS pull request labels, with separate channels for general updates and proofreaders.
- **Contributor Onboarding (`/join/`)** — two-step Netlify Form that verifies a contributor's Gravatar profile before submission.
- **Author Profiles (`/about/`)** loaded via Netlify Identity and Gravatar.
- **Social preview handling** — Open Graph / Twitter meta tags and a Netlify Edge Function (`facebook-bot`) for Facebook link previews.

---

## Project Structure

```text
.
├── .eleventy.js                  # Eleventy config, collections, filters, passthrough copies
├── netlify.toml                  # Build config, headers, and edge function routing
├── server.js                     # Local Node.js server with stubbed Netlify endpoints
├── test.js                       # Node built-in tests (quote data loader)
├── netlify/
│   └── functions/
│       ├── config/
│       │   ├── authors.json      # Pen name -> Discord ID mapping
│       │   └── proofreaders.json # Proofreader Discord IDs for review pings
│       ├── edge-functions/
│       │   └── facebook-bot.js   # Edge function for Facebook crawler previews
│       ├── editorial-update.js   # GitHub PR label webhook -> Discord notifications
│       └── get-authors.js        # Fetches Netlify Identity authors + Gravatar bios
└── src/
    ├── _data/                    # Global site data (site.json, banner.json, quote.js)
    ├── _includes/                # Nunjucks layouts & partials
    ├── admin/                    # Decap CMS config & role guards
    ├── announcements/            # Site announcements (Markdown)
    ├── css/                      # Stylesheets & theme variables
    ├── docs/                     # Community creed, guidelines, and workflow docs
    ├── images/                   # Site assets, icons, covers, and meta images
    ├── posts/                    # Published literature (Markdown)
    └── *.njk                     # Pages (home, archive, tags, about, join, success)
