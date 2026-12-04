import { Feed } from 'feed'
import { queryCollection } from '@nuxt/content/server'
import data from '#portfolio'

export default defineEventHandler(async (event) => {
  const { site } = data.config
  const posts = await queryCollection(event, 'posts').order('date', 'DESC').all()

  const feed = new Feed({
    title: site.name,
    description: site.description,
    id: site.url,
    link: site.url,
    language: 'en',
    copyright: `© ${site.name}`,
    feedLinks: { rss: `${site.url}/rss.xml` },
    author: { name: site.name, link: site.url },
  })

  for (const post of posts.filter(p => p.visibility === 'public')) {
    const url = `${site.url}${post.path}`
    feed.addItem({
      title: post.title,
      id: url,
      link: url,
      description: post.summary ?? post.description,
      date: new Date(post.date),
      category: [{ name: data.config.types[post.type]?.label ?? post.type }],
    })
  }

  setHeader(event, 'content-type', 'application/rss+xml; charset=utf-8')
  return feed.rss2()
})
