# Portfolio

Source of [clementgrennerat.com](https://clementgrennerat.com): Nuxt 4 + Nuxt Content, SSR in Docker (see `Dockerfile` and `.github/workflows/ci.yaml`).

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # fails on invalid content
```

## Content

Everything lives in `content/`, and is validated at build time by `modules/portfolio` (unknown tags, types, statuses or entry ids fail the build).

- `config.yaml`: site info, colour palette, and the vocabularies: `statuses`, post `types` (with `inlinable`) and category `tags`.
- `entries/*.yaml`: projects and experience, one shared schema (`modules/portfolio/schema.ts`).
  - `kind: project` entries show under `/projects/<id>`, the others under `/experience/<id>` and on the timeline.
  - `featured: <n>` puts a project on the home page, in that order.
  - `story: <post folder>` inlines that post on the entry page (its type must be `inlinable`, and it must list the entry).
  - `tags` are categories from `config.yaml`; `skills` is a free list (technologies, maker skills).
- `posts/<YYYY-MM-slug>/index.md`: one folder per post, with its pictures and short clips next to it. Keep pictures as PNG or JPEG originals: the build converts them to WebP (at most 2560px wide) and the pages use those.

### Post frontmatter

```yaml
title: Why I built Archypix
date: 2024-09-01          # when it happened
written: 2026-12-10       # optional: when it was written; shown as a retrospective if much later
type: story               # a key of `types` in config.yaml
entries: [archypix]       # zero or more entry ids; posts have no tags, their entries do
summary: One or two sentences for cards and RSS.
cover: ./cover.jpg        # optional: shown on cards and link previews, not on the post page
lang: en
visibility: public        # reserved for private posts later
```

### In Markdown

```md
![Alt text](./picture.jpg "Optional caption")

::gallery
![PCB](./pcb.jpg)
![Case](./case.jpg)
::

::you-tube{id="TlnMwqFfVYE" title="Server tour"}
::

:video-clip{src="./clip.mp4" title="First ride"}
```

Emoji work both as characters (🎹) and as shortcodes (`:tada:`).
