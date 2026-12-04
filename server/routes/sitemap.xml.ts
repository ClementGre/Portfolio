import { queryCollection } from '@nuxt/content/server'
import data from '#portfolio'

// Every public page, for search engines. Posts carry their date; an entry takes the date of its latest post.
export default defineEventHandler(async (event) => {
  const { site } = data.config
  const posts = (await queryCollection(event, 'posts').order('date', 'DESC').all())
    .filter(p => p.visibility === 'public')
  const day = (d: string | Date) => (typeof d === 'string' ? d : d.toISOString()).slice(0, 10)

  const urls: { path: string, lastmod?: string }[] = [
    { path: '/', lastmod: posts[0] && day(posts[0].date) },
    { path: '/projects' },
    { path: '/posts', lastmod: posts[0] && day(posts[0].date) },
    { path: '/about' },
  ]
  for (const entry of data.entries.filter(e => e.visibility === 'public')) {
    const latest = posts.find(p => p.entries?.includes(entry.id))
    urls.push({ path: `${entry.kind === 'project' ? '/projects' : '/experience'}/${entry.id}`, lastmod: latest && day(latest.date) })
  }
  for (const post of posts) urls.push({ path: post.path, lastmod: day(post.written ?? post.date) })

  const body = urls.map(u => `  <url><loc>${site.url}${u.path === '/' ? '' : u.path}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
})
