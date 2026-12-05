# Portfolio

My portfolio and blog, [clementgrennerat.com](https://clementgrennerat.com): projects and experience as entries, and dated posts about them. Built with Nuxt 4 and Nuxt Content, served by Node in Docker. README.md has the full reference for content files; this file is the short version plus how I want to work.

Most sessions here are about writing content (posts and entries), a few about maintaining the code.

## Repository layout

```
content/                  everything I write; validated at build time
  config.yaml             site info, palette, statuses, post types, tags
  entries/                projects.yaml and experience.yaml: one schema, listed in order
  posts/<YYYY-MM-slug>/   one folder per post: index.md and its pictures and short clips
app/                      the Nuxt app
  pages/                  /, /projects, /projects/[id], /experience/[id], /posts, /posts/[slug], /about
  components/             page pieces (HomeHero, Timeline, EntryPage, PostCard, ...)
  components/content/     what Markdown can use: ProseImg (pictures), Gallery, VideoClip, YouTube
  composables/            usePortfolio (config, entries, colours, formatting, media paths), usePosts
  plugins/effects.client  scroll reveal and the cursor glow
  assets/styles/          variables.styl (OKLCH colour families, fonts) and main.styl (global rules)
modules/portfolio/        local Nuxt module: loads and validates content, exposes it as #portfolio,
                          serves post media, picture sizes, reading times, WebP conversion
server/routes/            rss.xml, sitemap.xml, robots.txt
content.config.ts         the Nuxt Content collection of posts (mirrors postSchema)
public/                   favicon, fonts, entry icons, resume.pdf
```

## Writing a post

1. Create `content/posts/<YYYY-MM-slug>/index.md`, the folder named after the month it happened and a short slug (`2026-12-archypix-story`).
2. Put its pictures next to it and reference them relatively: `![Alt text](./picture.png "Caption")`. Keep the originals (PNG, JPEG) in the repo: the build converts them to WebP and scales them down. Large videos go on YouTube; short clips can sit in the folder.
3. Frontmatter:
   ```yaml
   title: Four years, three rebuilds: how Archypix is finally reaching v1.0
   date: 2026-12-05         # when it happened
   written: 2026-12-10      # optional, when it was written; a much later date shows it as a retrospective
   type: story              # a key of `types` in config.yaml: story, retrospective, announcement, update, note
   entries: [archypix]      # the projects or experience it is about
   tags: [dev, self-hosted] # keys of `tags` in config.yaml
   summary: One or two sentences, for cards, RSS and link previews.
   cover: ./cover.png       # optional, for cards and link previews; may be /media/posts/<other post>/<file>
   lang: en
   ```
   Quote a title that contains `: `.
4. Markdown extras: `::gallery` blocks (pictures in justified rows; a single picture gets its caption beside it), `:video-clip{src="./clip.mp4" title="…"}`, `::you-tube{id="…" title="…"}`, and emoji. Link other pages with site paths: `/projects/<id>`, `/experience/<id>`, `/posts/<folder>`.
5. To make a post the story of an entry, inlined on its page, set `story: <folder>` on the entry. The post's type must be inlinable (story or retrospective) and list the entry in `entries`. A story of 4 minutes or more starts folded behind a "Read the whole story" button.

The reading time on cards, the sitemap and the RSS feed update by themselves. `npm run build` fails on unknown tags, types, statuses or entry ids, on a story that doesn't match its entry, and on broken internal links.

## Proofreading my posts

I write my stories and posts myself, in English, which is not my first language. When I ask you to proofread one, I want this kind of proofreading:

- **Fix, don't rewrite.** Fix spelling, grammar, vocabulary and punctuation, and rephrase what sounds odd or too French (for example "returned into my face" becomes "came back to bite me"). Keep my words, my tone and my sentences wherever they work. The post must still sound like me, not like a polished rewrite.
- **Structure lightly.** You may split or merge paragraphs where the shape feels more natural, split a long paragraph or section, add a missing section number, and point out contradictions or unclear passages and fix them with the smallest change. Don't reorder the story, cut content or add new ideas or facts of your own; suggest them instead.
- **Keep the facts.** Never change dates, numbers, names or technical claims. If one looks wrong, ask me.
- **Link to the rest of the site.** When I mention something that has a page here (an internship, a school, the student union, the homelab, another project or post), link to it. Link each external tool or site once, at its first mention, and check the links point to the right place.
- **No links in headings.** Headings are already anchor links: move a heading's link into the text below it.
- **Check the frontmatter.** Title, summary, cover, type, entries and tags must be valid and match the post. Picture alt texts and captions get the same proofreading.
- **Then give feedback separately.** After the fixes, tell me what works in the story and what could make it stronger (missing pictures, an abrupt ending, a title that doesn't match the content), as suggestions I decide on, not as edits.

## Maintaining the code

- `npm run dev` (http://localhost:3000), `npm run build`, `npx nuxt typecheck`. Run the type check and the build before committing code changes; the build prerenders every page and fails on errors.
- Deployment: every push builds the Docker image in `.github/workflows/ci.yaml` and pushes it to GHCR.
- Design: serif (Domine), pastel and light, English only, light mode only. Keep that style; colours come from the OKLCH families in `variables.styl` (`.hue` with `--h`), keeping a 4.5:1 contrast at least for text.
- Stylus: wrap CSS functions Stylus would evaluate (`oklch()`, `min()`, `calc()` with variables) in `unquote()`. Rules that depend on `html.js` go in `main.styl`: Vue's scoped `:global()` drops the rest of the selector.
- Entry and post schemas live in `modules/portfolio/schema.ts`; `content.config.ts` mirrors the post schema for Nuxt Content.
- In dev, a hot reload of a component's style can show a harmless `CssSyntaxError` overlay; a page reload clears it.
- Commit after each request, and amend the last commit when the request fixes it.
