<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { config, hueStyle } = usePortfolio()
const { data: posts } = await usePosts()

const types = computed(() => Object.entries(config.types).filter(([key]) => posts.value.some(p => p.type === key)))
const active = computed(() => typeof route.query.type === 'string' ? route.query.type : undefined)
const shown = computed(() => active.value ? posts.value.filter(p => p.type === active.value) : posts.value)
const byYear = computed(() => {
  const groups = new Map<number, typeof posts.value>()
  for (const p of shown.value) {
    const y = toDate(p.date).getUTCFullYear()
    groups.set(y, [...groups.get(y) ?? [], p])
  }
  return [...groups.entries()]
})
const toggle = (type: string) => router.replace({ query: active.value === type ? {} : { type } })

useSeoMeta({ title: 'Posts', ogTitle: 'Posts', description: 'Stories, build logs and announcements about my projects.' })
</script>

<template>
  <section class="band hue page" :style="hueStyle('green')">
    <div class="container">
      <h2 class="title">Posts</h2>
      <p class="lead">
        Stories behind my projects, build logs, announcements and retrospectives.
        <a href="/rss.xml" class="rss"><Icon name="ph:rss-simple-bold"/> RSS</a>
      </p>
      <div v-if="types.length > 1" class="filters" role="group" aria-label="Filter by type">
        <button type="button" :class="{ on: !active }" @click="router.replace({ query: {} })">All</button>
        <button v-for="[key, t] in types" :key="key" type="button" class="hue" :style="hueStyle(t.color)" :class="{ on: active === key }" @click="toggle(key)">
          {{ t.label }}
        </button>
      </div>
      <div v-for="[year, list] in byYear" :key="year" class="year">
        <h3 class="year-label">{{ year }}</h3>
        <div class="list">
          <div v-for="(post, i) in list" :key="post.path" :data-reveal="i * 0.05">
            <PostCard :post="post"/>
          </div>
        </div>
      </div>
      <p v-if="!shown.length" class="empty">Nothing here yet.</p>
    </div>
  </section>
</template>

<style scoped lang="stylus">
.page
  min-height 80vh

.rss
  display inline-flex
  align-items center
  gap .25rem
  margin-left .4rem
  font-size .9rem
  color var(--c)
  text-decoration none

  &:hover
    text-decoration underline

.filters
  display flex
  flex-wrap wrap
  gap .4rem
  margin-bottom 1.5rem

  button
    font inherit
    font-size .9rem
    cursor pointer
    border 1px solid var(--c-light)
    background white
    color var(--c)
    padding .3rem .7rem
    border-radius 1rem
    transition background-color .15s ease, color .15s ease

    &:hover
      background var(--c-bg)

    &.on
      background var(--c)
      border-color var(--c)
      color white

.year
  display grid
  grid-template-columns 5rem 1fr
  gap 1rem
  margin-bottom 2rem

.year-label
  margin .9rem 0 0
  font-family var(--sans)
  font-size 1.6rem
  font-weight 700
  color transparent
  -webkit-text-stroke 1px var(--c)
  position sticky
  top 4.5rem
  align-self start

.list
  display flex
  flex-direction column
  gap 1rem

.empty
  color var(--c)

@media (max-width: 640px)
  .year
    grid-template-columns 1fr
    gap .3rem

  .year-label
    position static
</style>
