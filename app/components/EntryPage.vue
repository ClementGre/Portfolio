<script setup lang="ts">
// Page of a project or an experience: its header, its description, its inlined story, then its other posts.
const props = defineProps<{ kind: 'project' | 'experience' }>()
const route = useRoute()
const { site, entryById, entryColor, hueStyle, type } = usePortfolio()

const id = String(route.params.id)
const item = entryById(id)
if (!item || (props.kind === 'project') !== (item.kind === 'project'))
  throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true })

const { data: posts } = await usePosts()
const related = computed(() => posts.value.filter(p => p.entries.includes(id) && p.path !== `/posts/${item.story}`))

const { data: story } = await useAsyncData(`story:${id}`, () =>
  item.story ? queryCollection('posts').path(`/posts/${item.story}`).first() : Promise.resolve(null))
provide('postPath', story.value?.path)

const paragraphs = item.description.split('\n').filter(Boolean)

// The link preview uses the story's cover, or else the cover of the latest post about this entry,
// or else the entry's icon as a small square (link previews don't show SVG)
const cover = [story.value, ...related.value].map(p => p && resolvePostMedia(p.cover, p.path)).find(Boolean)
const icon = item.icon && !item.icon.endsWith('.svg') ? item.icon : undefined
const image = cover ?? icon
useSeoMeta({
  title: item.title,
  ogTitle: item.title,
  description: item.tagline,
  ogDescription: item.tagline,
  ogImage: image && (image.startsWith('/') ? `${site.url}${image}` : image),
  twitterCard: cover ? 'summary_large_image' : 'summary',
})
</script>

<template>
  <div class="hue entry" :style="hueStyle(entryColor(item))">
    <section class="band">
      <div class="container narrow">
        <PageCrumbs :parent="kind === 'project' ? { label: 'Projects', to: '/projects' } : { label: 'Experience', to: '/about#experience' }" :current="item.title"/>
        <EntryHeader :item="item"/>
      </div>
    </section>

    <section class="band white">
      <div class="container narrow">
        <div class="description">
          <p v-for="p in paragraphs" :key="p">{{ p }}</p>
        </div>
        <div v-if="item.skills.length" class="skills">
          <span v-for="s in item.skills" :key="s">{{ s }}</span>
        </div>
      </div>
    </section>

    <section v-if="story" class="band white story">
      <div class="container narrow">
        <div class="story-head">
          <Chip :label="type(story.type)?.label ?? story.type" :color="type(story.type)?.color" solid/>
          <h2>{{ story.title }}</h2>
          <p class="meta">
            {{ formatDate(story.date) }}
            <NuxtLink :to="story.path" class="permalink"><Icon name="ph:link-simple"/> Read as a post</NuxtLink>
          </p>
        </div>
        <ContentRenderer :value="story" class="prose"/>
      </div>
    </section>

    <section v-if="related.length" class="band">
      <div class="container narrow">
        <h2 class="title">Posts</h2>
        <div class="posts">
          <div v-for="(post, i) in related" :key="post.path" :data-reveal="i * 0.05">
            <PostCard :post="post" hide-entries/>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped lang="stylus">
.narrow
  --container 760px

.description
  font-size 1.12rem
  line-height 1.7
  color unquote('oklch(0.28 0.01 70)')

  p
    margin 0 0 .8rem

.skills
  display flex
  flex-wrap wrap
  gap .4rem 1rem
  margin-top 1rem
  font-size .9rem
  color var(--c)

  span:before
    content '◆'
    font-size .6em
    margin-right .45em
    color var(--c-light)
    vertical-align .15em

.story
  border-top 1px solid var(--c-lighter)

.story-head
  margin-bottom 2rem

  h2
    font-size 1.7rem
    line-height 1.3
    color var(--c-darker)
    margin .6rem 0 .4rem

  .meta
    margin 0
    display flex
    gap 1rem
    align-items center
    color var(--c)
    font-size .9rem

  .permalink
    display inline-flex
    align-items center
    gap .25rem
    text-decoration none
    color var(--c)

    &:hover
      text-decoration underline

.posts
  display flex
  flex-direction column
  gap 1rem
</style>
