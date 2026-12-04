import { defineCollection, defineContentConfig, z } from '@nuxt/content'

// Mirrors postSchema in modules/portfolio/schema.ts, which also cross-checks types, tags and entries.
export default defineContentConfig({
  collections: {
    posts: defineCollection({
      type: 'page',
      source: 'posts/*/index.md',
      schema: z.object({
        date: z.date(),
        written: z.date().optional(),
        type: z.string(),
        entries: z.array(z.string()).default([]),
        tags: z.array(z.string()).default([]),
        summary: z.string().optional(),
        cover: z.string().optional(),
        lang: z.string().default('en'),
        visibility: z.enum(['public', 'private']).default('public'),
      }),
    }),
  },
})
