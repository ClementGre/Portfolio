<script setup lang="ts">
const route = useRoute()
const { site, type, entryById, entryPath, entryColor, hueStyle } = usePortfolio()
const path = `/posts/${route.params.slug}`

const { data: post } = await useAsyncData(`post:${path}`, () => queryCollection('posts').path(path).first())
if (!post.value || post.value.visibility !== 'public')
  throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })

const p = post.value
provide('postPath', p.path)
const t = type(p.type)
const linked = (p.entries ?? []).map(entryById).filter(e => !!e)
// The post takes the colour of its first entry, so a story looks the same here and on its project page
const color = linked[0] ? entryColor(linked[0]) : t?.color
// The cover is for cards and link previews; the body places its own pictures
const cover = resolvePostMedia(p.cover, p.path)
const minutes = readingMinutes(p.path)
const storyOf = linked.filter(e => `/posts/${e.story}` === p.path)

// Neighbours in the posts list, which is newest first
const { data: posts } = await usePosts()
const index = computed(() => posts.value.findIndex(x => x.path === p.path))
const newer = computed(() => index.value > 0 ? posts.value[index.value - 1] : undefined)
const older = computed(() => index.value >= 0 ? posts.value[index.value + 1] : undefined)

const description = p.summary ?? p.description
const image = cover && (cover.startsWith('/') ? `${site.url}${cover}` : cover)
useSeoMeta({
  title: p.title,
  ogTitle: p.title,
  description,
  ogDescription: description,
  ogType: 'article',
  ogImage: image,
  twitterCard: image ? 'summary_large_image' : 'summary',
  articlePublishedTime: toDate(p.date).toISOString(),
  articleModifiedTime: p.written ? toDate(p.written).toISOString() : undefined,
  articleAuthor: [site.name],
  articleTag: p.tags,
})
useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  'headline': p.title,
  'description': description,
  'image': image,
  'datePublished': toDate(p.date).toISOString().slice(0, 10),
  'dateModified': p.written ? toDate(p.written).toISOString().slice(0, 10) : undefined,
  'inLanguage': p.lang,
  'url': `${site.url}${p.path}`,
  'author': { '@type': 'Person', 'name': site.name, 'url': site.url },
  'about': linked.map(e => e.title),
}) }] })
</script>

<template>
  <article class="hue" :style="hueStyle(color)" :lang="post!.lang">
    <section class="band">
      <div class="container narrow head">
        <PageCrumbs :parent="{ label: 'Posts', to: '/posts' }" :current="p.title"/>
        <p class="meta">
          <Chip :label="t?.label ?? p.type" :color="t?.color" solid/>
          <time :datetime="toDate(p.date).toISOString().slice(0, 10)">{{ formatDate(p.date) }}</time>
          <span v-if="minutes" class="minutes" :title="`About ${minutes} minute${minutes > 1 ? 's' : ''} to read`"><Icon name="fa7-solid:clock"/>{{ minutes }} min</span>
        </p>
        <h1>{{ p.title }}</h1>
        <p v-if="isRetrospective(p)" class="retro">
          <Icon name="fa7-solid:clock-rotate-left"/>
          Retrospective, written in {{ formatDate(p.written!, false) }}
        </p>
        <div v-if="linked.length" class="entries">
          <Chip v-for="e in linked" :key="e.id" :label="e.title" :color="entryColor(e)" :to="entryPath(e)">
            <Icon name="fa7-solid:puzzle-piece"/>{{ e.title }}
          </Chip>
        </div>
      </div>
    </section>
    <section class="band white">
      <div class="container narrow">
        <ContentRenderer :value="post!" class="prose"/>
        <footer class="post-footer">
          <p v-if="storyOf.length">
            This is the story of
            <template v-for="(e, i) in storyOf" :key="e.id">{{ i ? ', ' : '' }}<NuxtLink :to="entryPath(e)">{{ e.title }}</NuxtLink></template>.
            See its page for the latest status and every update.
          </p>
          <p>
            Questions or thoughts? <ContactButton variant="inline" label="Send me an email"/>.
          </p>
        </footer>
        <nav class="post-nav" aria-label="More posts">
          <NuxtLink v-if="older" :to="older.path" class="older">
            <span class="dir"><Icon name="fa7-solid:arrow-left"/> Older</span>
            <span class="title">{{ older.title }}</span>
          </NuxtLink>
          <span v-else/>
          <NuxtLink v-if="newer" :to="newer.path" class="newer">
            <span class="dir">Newer <Icon name="fa7-solid:arrow-right"/></span>
            <span class="title">{{ newer.title }}</span>
          </NuxtLink>
        </nav>
        <!-- Where to go next: the pages of the entries this post is about, and every post -->
        <div class="all-posts">
          <LinkButton v-for="e in linked" :key="e.id" :href="entryPath(e)" :text="e.title" icon="fa7-solid:puzzle-piece" class="hue" :style="hueStyle(entryColor(e))"/>
          <LinkButton href="/posts" text="All posts" icon="fa7-solid:list"/>
        </div>
      </div>
    </section>
  </article>
</template>

<style scoped lang="stylus">
.narrow
  --container 760px

.head
  padding-bottom 2rem


.meta
  display flex
  align-items center
  flex-wrap wrap
  gap .6rem
  margin 1.4rem 0 .6rem
  color var(--c)
  font-size .95rem

  .minutes
    margin-left auto
    display inline-flex
    align-items center
    gap .3rem
    white-space nowrap

h1
  margin 0
  font-size clamp(1.7rem, 4.5vw, 2.4rem)
  line-height 1.25
  color var(--c-darker)

.retro
  display inline-flex
  align-items center
  gap .4rem
  margin 1rem 0 0
  padding .3rem .7rem
  border-radius .3rem
  background var(--c-lighter)
  color var(--c-dark)
  font-size .9rem
  font-style italic

.entries
  display flex
  flex-wrap wrap
  gap .4rem
  margin-top 1.2rem

.post-footer
  margin-top 3rem
  padding-top 1.2rem
  border-top 1px solid var(--c-lighter)
  color var(--c)
  font-size .95rem
  line-height 1.6

  p
    margin 0 0 .5rem

  a
    color var(--c-darker)

.post-nav
  display grid
  grid-template-columns 1fr 1fr
  gap 1rem
  margin-top 2rem

  a
    display flex
    flex-direction column
    gap .3rem
    padding .9rem 1rem
    border-radius .5rem
    border 1px solid var(--c-lighter)
    text-decoration none
    color var(--c-darker)
    transition background-color .15s ease, border-color .15s ease

    &:hover
      background var(--c-bg)
      border-color var(--c-light)

  .newer
    text-align right
    grid-column 2

  .dir
    display inline-flex
    align-items center
    gap .3rem
    font-size .85rem
    color var(--c)

  .newer .dir
    align-self flex-end

  .title
    line-height 1.4
    display -webkit-box
    -webkit-line-clamp 2
    -webkit-box-orient vertical
    overflow hidden

.all-posts
  display flex
  flex-wrap wrap
  justify-content center
  gap .6rem
  margin-top 1.5rem

@media (max-width: 560px)
  .post-nav
    grid-template-columns 1fr

    .newer
      grid-column 1
</style>
