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
const storyOf = linked.filter(e => `/posts/${e.story}` === p.path)

useSeoMeta({
  title: p.title,
  ogTitle: p.title,
  description: p.summary,
  ogDescription: p.summary,
  ogType: 'article',
  ogImage: cover ? `${site.url}${cover}` : undefined,
  articlePublishedTime: toDate(p.date).toISOString(),
})
</script>

<template>
  <article class="hue" :style="hueStyle(color)" :lang="post!.lang">
    <section class="band">
      <div class="container narrow head">
        <NuxtLink to="/posts" class="back"><Icon name="ph:arrow-left"/> All posts</NuxtLink>
        <p class="meta">
          <Chip :label="t?.label ?? p.type" :color="t?.color" solid/>
          <time :datetime="toDate(p.date).toISOString().slice(0, 10)">{{ formatDate(p.date) }}</time>
        </p>
        <h1>{{ p.title }}</h1>
        <p v-if="isRetrospective(p)" class="retro">
          <Icon name="ph:clock-counter-clockwise"/>
          Retrospective, written in {{ formatDate(p.written!, false) }}
        </p>
        <div v-if="linked.length" class="entries">
          <Chip v-for="e in linked" :key="e.id" :label="e.title" :color="entryColor(e)" :to="entryPath(e)">
            <Icon name="ph:puzzle-piece"/>{{ e.title }}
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
            Questions or thoughts? Reach me on
            <a :href="site.links.linkedin" target="_blank" rel="noopener">LinkedIn</a> or
            <a :href="site.links.github" target="_blank" rel="noopener">GitHub</a>.
          </p>
        </footer>
      </div>
    </section>
  </article>
</template>

<style scoped lang="stylus">
.narrow
  --container 760px

.head
  padding-bottom 2rem

.back
  display inline-flex
  align-items center
  gap .35rem
  color var(--c)
  text-decoration none
  font-size .95rem

  &:hover
    color var(--c-darker)

.meta
  display flex
  align-items center
  gap .6rem
  margin 1.4rem 0 .6rem
  color var(--c)
  font-size .95rem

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
</style>
