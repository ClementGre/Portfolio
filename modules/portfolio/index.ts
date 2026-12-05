import { existsSync, readdirSync, readFileSync, rmSync, statSync, watch } from 'node:fs'
import { join } from 'node:path'
import { addTemplate, addTypeTemplate, defineNuxtModule, updateTemplates, useLogger } from '@nuxt/kit'
import { imageSize } from 'image-size'
import { parse } from 'yaml'
import { z } from 'zod'
import { configSchema, entrySchema, postSchema, type Entry, type PortfolioConfig } from './schema'

/**
 * Loads content/config.yaml and content/entries/*.yaml, validates them together with the
 * frontmatter of every post, and exposes the result as `#portfolio` to the app and the server.
 * It also serves the files next to each post (pictures, videos) under /media/posts/<folder>/.
 */
export default defineNuxtModule({
  meta: { name: 'portfolio' },
  setup(_, nuxt) {
    const logger = useLogger('portfolio')
    const contentDir = join(nuxt.options.rootDir, 'content')
    const postsDir = join(contentDir, 'posts')

    let data = load()

    function load() {
      const { config, entries, posts, errors } = loadAndValidate(contentDir)
      if (errors.length) {
        const message = `Invalid content:\n  - ${errors.join('\n  - ')}`
        if (nuxt.options.dev) logger.error(message)
        else throw new Error(message)
      }
      return { config, entries, posts, mediaSizes: mediaSizes(postsDir), readingMinutes: readingMinutes(postsDir) }
    }

    addTemplate({
      filename: 'portfolio-data.mjs',
      write: true,
      getContents: () => `export default ${JSON.stringify({ config: hideEmail(data.config), entries: data.entries, mediaSizes: data.mediaSizes, readingMinutes: data.readingMinutes })}`,
    })
    addTypeTemplate({
      filename: 'types/portfolio-data.d.ts',
      getContents: () => `declare module '#portfolio' {
  const data: {
    config: import('${join(nuxt.options.rootDir, 'modules/portfolio/schema')}').PortfolioConfig
    entries: import('${join(nuxt.options.rootDir, 'modules/portfolio/schema')}').Entry[]
    mediaSizes: Record<string, [number, number]>
    readingMinutes: Record<string, number>
  }
  export default data
}`,
    }, { nitro: true, nuxt: true })

    const dataPath = join(nuxt.options.buildDir, 'portfolio-data.mjs')
    nuxt.options.alias['#portfolio'] = dataPath
    nuxt.hook('nitro:config', (nitro) => {
      nitro.alias = { ...nitro.alias, '#portfolio': dataPath }
      nitro.publicAssets ||= []
      nitro.publicAssets.push({ dir: postsDir, baseURL: '/media/posts', maxAge: 60 * 60 * 24 * 7 })
      nitro.prerender ||= {}
      nitro.prerender.routes = [
        ...(nitro.prerender.routes || []),
        '/', '/projects', '/posts', '/about', '/rss.xml', '/sitemap.xml', '/robots.txt',
        ...data.entries.filter(e => e.visibility === 'public').map(entryPath),
        ...data.posts.map(p => `/posts/${p}`),
      ]
    })

    // Only a post's media is public: drop the Markdown sources from the served copy
    nuxt.hook('nitro:init', (nitro) => {
      nitro.hooks.hook('compiled', () => {
        const media = join(nitro.options.output.publicDir, 'media/posts')
        for (const folder of existsSync(media) ? readdirSync(media) : [])
          for (const file of readdirSync(join(media, folder)).filter(f => f.endsWith('.md')))
            rmSync(join(media, folder, file))
      })
    })

    // Nuxt only watches app/, so watch content/ ourselves to reload the data while developing
    if (nuxt.options.dev) {
      let pending: ReturnType<typeof setTimeout> | undefined
      const watcher = watch(contentDir, { recursive: true }, (_event, file) => {
        if (!file || !(file === 'config.yaml' || file.startsWith('entries') || file.endsWith('index.md'))) return
        clearTimeout(pending)
        pending = setTimeout(async () => {
          try {
            data = load()
            await updateTemplates({ filter: t => t.filename === 'portfolio-data.mjs' })
          }
          catch (error) {
            logger.error(error)
          }
        }, 100)
      })
      nuxt.hook('close', () => watcher.close())
    }
  },
})

/**
 * Keeps the email address out of the HTML and the scripts as plain text, so scrapers that grep
 * for addresses miss it: it ships reversed and base64-encoded, and is decoded when someone asks for it.
 */
function hideEmail(config: PortfolioConfig): PortfolioConfig {
  const { email, ...site } = config.site
  if (!email) return config
  const emailKey = Buffer.from([...email].reverse().join(''), 'utf8').toString('base64')
  return { ...config, site: { ...site, emailKey } }
}

export function entryPath(entry: Pick<Entry, 'id' | 'kind'>) {
  return `${entry.kind === 'project' ? '/projects' : '/experience'}/${entry.id}`
}

function loadAndValidate(contentDir: string) {
  const errors: string[] = []
  const issues = (where: string, error: z.ZodError) =>
    error.issues.forEach(i => errors.push(`${where}: ${i.path.join('.') || '(root)'}: ${i.message}`))

  // Config
  const rawConfig = parse(readFileSync(join(contentDir, 'config.yaml'), 'utf8'))
  const configResult = configSchema.safeParse(rawConfig)
  if (!configResult.success) {
    issues('config.yaml', configResult.error)
    throw new Error(`Invalid content/config.yaml:\n  - ${errors.join('\n  - ')}`)
  }
  const config: PortfolioConfig = configResult.data
  const checkColor = (where: string, color: string) => {
    if (!(color in config.palette)) errors.push(`config.yaml: ${where}: unknown palette colour "${color}"`)
  }
  for (const group of ['statuses', 'types', 'tags'] as const)
    for (const [key, value] of Object.entries(config[group])) checkColor(`${group}.${key}`, value.color)

  // Entries
  const entriesDir = join(contentDir, 'entries')
  const entries: Entry[] = []
  for (const file of readdirSync(entriesDir).filter(f => /\.ya?ml$/.test(f)).sort()) {
    const raw = parse(readFileSync(join(entriesDir, file), 'utf8'))
    if (!Array.isArray(raw)) {
      errors.push(`entries/${file}: expected a list of entries`)
      continue
    }
    raw.forEach((item, i) => {
      const result = entrySchema.safeParse(item)
      if (result.success) entries.push(result.data)
      else issues(`entries/${file}[${item?.id ?? i}]`, result.error)
    })
  }
  const ids = new Set<string>()
  for (const e of entries) {
    if (ids.has(e.id)) errors.push(`entries: duplicate id "${e.id}"`)
    ids.add(e.id)
    if (!(e.status in config.statuses)) errors.push(`entry ${e.id}: unknown status "${e.status}"`)
    e.tags.filter(t => !(t in config.tags)).forEach(t => errors.push(`entry ${e.id}: unknown tag "${t}"`))
  }

  // Posts
  const postsDir = join(contentDir, 'posts')
  const posts: string[] = []
  const postTypes = new Map<string, { type: string, entries: string[] }>()
  for (const folder of existsSync(postsDir) ? readdirSync(postsDir).sort() : []) {
    const file = join(postsDir, folder, 'index.md')
    if (!existsSync(file)) continue
    if (!/^[a-z0-9][a-z0-9-]*$/.test(folder)) errors.push(`posts/${folder}: folder names must be lowercase slugs`)
    const front = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)
    const result = postSchema.safeParse(front ? parse(front[1] ?? "") : {})
    if (!result.success) {
      issues(`posts/${folder}`, result.error)
      continue
    }
    const post = result.data
    posts.push(folder)
    postTypes.set(folder, post)
    if (!(post.type in config.types)) errors.push(`posts/${folder}: unknown type "${post.type}"`)
    post.tags.filter(t => !(t in config.tags)).forEach(t => errors.push(`posts/${folder}: unknown tag "${t}"`))
    post.entries.filter(id => !ids.has(id)).forEach(id => errors.push(`posts/${folder}: unknown entry "${id}"`))
  }

  // Stories
  for (const e of entries.filter(e => e.story)) {
    const post = postTypes.get(e.story!)
    if (!post) errors.push(`entry ${e.id}: story "${e.story}" is not a post folder`)
    else if (!config.types[post.type]?.inlinable) errors.push(`entry ${e.id}: story "${e.story}" has type "${post.type}", which is not inlinable`)
    else if (!post.entries.includes(e.id)) errors.push(`entry ${e.id}: story "${e.story}" does not list "${e.id}" in its entries`)
  }

  return { config, entries, posts, errors }
}

// Width and height of every picture next to a post, by served path, so pages can reserve
// their space and galleries can lay pictures out by aspect ratio before they load
function mediaSizes(postsDir: string) {
  const sizes: Record<string, [number, number]> = {}
  for (const folder of existsSync(postsDir) ? readdirSync(postsDir) : []) {
    const dir = join(postsDir, folder)
    if (!statSync(dir).isDirectory()) continue
    for (const file of readdirSync(dir).filter(f => /\.(png|jpe?g|webp|gif|avif)$/i.test(f))) {
      try {
        const { width, height, orientation } = imageSize(readFileSync(join(dir, file)))
        if (width && height) sizes[`/media/posts/${folder}/${file}`] = orientation && orientation >= 5 ? [height, width] : [width, height]
      }
      catch {}
    }
  }
  return sizes
}

// Reading time of every post, by folder: the words of its text at 220 words a minute,
// leaving out the frontmatter, comments, code, pictures, link targets and component syntax
function readingMinutes(postsDir: string) {
  const minutes: Record<string, number> = {}
  for (const folder of existsSync(postsDir) ? readdirSync(postsDir) : []) {
    const file = join(postsDir, folder, 'index.md')
    if (!existsSync(file)) continue
    const text = readFileSync(file, 'utf8')
      .replace(/^---\r?\n[\s\S]*?\r?\n---/, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/```[\s\S]*?```/g, '')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/^\s*::.*$/gm, '')
      .replace(/\{[^}]*\}/g, '')
    const words = text.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length
    minutes[folder] = Math.max(1, Math.round(words / 220))
  }
  return minutes
}
