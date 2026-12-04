import { z } from 'zod'

const yearMonth = z.string().regex(/^\d{4}-\d{2}$/, 'expected YYYY-MM')
const slug = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'expected a lowercase slug')
const colored = z.object({ label: z.string(), color: z.string() })

export const configSchema = z.object({
  site: z.object({
    name: z.string(),
    url: z.string().url(),
    description: z.string(),
    headline: z.array(z.string()),
    links: z.record(z.string(), z.string()),
    // Never shipped as is: the module replaces it with emailKey, decoded in the browser on demand
    email: z.string().email().optional(),
    emailKey: z.string().optional(),
  }),
  palette: z.record(z.string(), z.number()),
  statuses: z.record(slug, colored),
  types: z.record(slug, colored.extend({ inlinable: z.boolean().default(false) })),
  tags: z.record(slug, colored),
})

export const entrySchema = z.object({
  id: slug,
  kind: z.enum(['work', 'school', 'association', 'project']),
  title: z.string(),
  org: z.string().optional(),
  tagline: z.string(),
  description: z.string().default(''),
  tags: z.array(z.string()).default([]),
  skills: z.array(z.string()).default([]),
  period: z.object({ start: yearMonth, end: yearMonth.optional() }),
  status: z.string(),
  featured: z.number().int().positive().optional(),
  story: z.string().optional(),
  icon: z.string().optional(),
  cover: z.string().optional(),
  links: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
  visibility: z.enum(['public', 'private']).default('public'),
})

// Frontmatter of content/posts/<folder>/index.md. Mirrored in content.config.ts for Nuxt Content.
export const postSchema = z.object({
  title: z.string(),
  date: z.union([z.date(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
  written: z.union([z.date(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional(),
  type: z.string(),
  entries: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  summary: z.string().optional(),
  cover: z.string().optional(),
  lang: z.string().default('en'),
  visibility: z.enum(['public', 'private']).default('public'),
})

export type PortfolioConfig = z.infer<typeof configSchema>
export type Entry = z.infer<typeof entrySchema>
