import data from '#portfolio'
import type { Entry } from '../../modules/portfolio/schema'

export type { Entry }

export interface PostMeta {
  path: string
  title: string
  date: string | Date
  written?: string | Date
  type: string
  entries: string[]
  tags: string[]
  summary?: string
  cover?: string
  visibility: 'public' | 'private'
}

export const POST_LIST_FIELDS = ['path', 'title', 'date', 'written', 'type', 'entries', 'tags', 'summary', 'cover', 'visibility'] as const

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function usePortfolio() {
  const { config } = data
  const entries = data.entries.filter(e => e.visibility === 'public')

  const entryById = (id: string) => entries.find(e => e.id === id)
  const entryPath = (e: Pick<Entry, 'id' | 'kind'>) => `${e.kind === 'project' ? '/projects' : '/experience'}/${e.id}`

  const hue = (color?: string) => config.palette[color ?? ''] ?? config.palette.green
  const hueStyle = (color?: string) => ({ '--h': String(hue(color)) })

  /** Colour family of an entry: orange for experience, green for tinkering, pink for dev. */
  const entryColor = (e: Entry) => e.kind !== 'project' ? 'orange' : e.tags.includes('tinkering') || e.tags.includes('hardware') ? 'green' : 'pink'

  const byStartDesc = (a: Entry, b: Entry) => (b.period.end ?? '9999').localeCompare(a.period.end ?? '9999') || b.period.start.localeCompare(a.period.start)

  const projects = entries.filter(e => e.kind === 'project').sort(byStartDesc)
  const experience = entries.filter(e => e.kind !== 'project').sort(byStartDesc)
  const featured = entries.filter(e => e.featured).sort((a, b) => a.featured! - b.featured!)

  return {
    config,
    site: config.site,
    entries,
    projects,
    experience,
    featured,
    entryById,
    entryPath,
    entryColor,
    hue,
    hueStyle,
    status: (key: string) => config.statuses[key],
    type: (key: string) => config.types[key],
    tag: (key: string) => config.tags[key],
  }
}

export function formatYearMonth(ym: string) {
  const [y, m] = ym.split('-')
  return `${MONTHS[Number(m) - 1]} ${y}`
}

/** Years shown on a timeline piece: end on top, start below, like the original site. */
export function periodYears(period: Entry['period']) {
  const start = period.start.slice(0, 4)
  const end = period.end?.slice(0, 4)
  return { start, end: end === start ? undefined : end ?? 'Now' }
}

export function formatPeriod(period: Entry['period']) {
  return `${formatYearMonth(period.start)} – ${period.end ? formatYearMonth(period.end) : 'now'}`
}

export function toDate(d: string | Date) {
  return typeof d === 'string' ? new Date(`${d.slice(0, 10)}T12:00:00Z`) : d
}

export function formatDate(d: string | Date, withDay = true) {
  const date = toDate(d)
  return `${withDay ? `${date.getUTCDate()} ` : ''}${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}

/** A post is a retrospective when it was written more than two months after what it is about. */
export function isRetrospective(post: Pick<PostMeta, 'date' | 'written'>) {
  if (!post.written) return false
  return toDate(post.written).getTime() - toDate(post.date).getTime() > 60 * 24 * 3600 * 1000
}

/**
 * Resolves a path relative to a post folder (./picture.jpg) to where it is served.
 * In the built site, PNG and JPEG pictures are served as WebP (see modules/portfolio).
 */
export function resolvePostMedia(src: string | undefined, postPath: string | undefined) {
  if (!src || /^(https?:)?\/\//.test(src)) return src
  if (src.startsWith('/')) return data.mediaFiles[src] ?? src
  if (!postPath) return src
  const path = `/media/posts/${postPath.replace(/^\/posts\//, '')}/${src.replace(/^\.\//, '')}`
  return data.mediaFiles[path] ?? path
}

// [width, height] of a picture next to a post, from its served path; undefined for other pictures
export function mediaSize(src: string | undefined) {
  return src ? data.mediaSizes[src] : undefined
}

// Minutes to read a post, from its path (/posts/<folder>)
export function readingMinutes(postPath: string | undefined) {
  return postPath ? data.readingMinutes[postPath.replace(/^\/posts\//, '')] : undefined
}

// Links to other sites (http, https) and to files (/resume.pdf, /media/…) open in a new tab
export function opensInNewTab(href: string | undefined) {
  return !!href && (/^https?:\/\//.test(href) || /^\/[^?#]*\.[a-z0-9]+(?:[?#]|$)/i.test(href))
}
