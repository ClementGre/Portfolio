<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { projects, config, hueStyle } = usePortfolio()

// Only the tags some project uses, in config order
const tags = Object.entries(config.tags).filter(([key]) => projects.some(p => p.tags.includes(key)))
const active = computed(() => typeof route.query.tag === 'string' ? route.query.tag : undefined)
const shown = computed(() => active.value ? projects.filter(p => p.tags.includes(active.value!)) : projects)
const toggle = (tag: string) => router.replace({ query: active.value === tag ? {} : { tag } })

useSeoMeta({ title: 'Projects', ogTitle: 'Projects', description: 'Every project I’ve built: software, self-hosting and hardware.' })
</script>

<template>
  <section class="band hue page" :style="hueStyle('pink')">
    <div class="container">
      <h2 class="title">Projects</h2>
      <p class="lead">
        Everything I’ve built, from apps used by thousands to things I made with my hands. Each one links to its story and its posts.
      </p>
      <div class="filters" role="group" aria-label="Filter by tag">
        <button type="button" :class="{ on: !active }" @click="router.replace({ query: {} })">All</button>
        <button v-for="[key, t] in tags" :key="key" type="button" class="hue" :style="hueStyle(t.color)" :class="{ on: active === key }" @click="toggle(key)">
          {{ t.label }}
        </button>
      </div>
      <Timeline :key="active ?? 'all'" :items="shown"/>
    </div>
  </section>
</template>

<style scoped lang="stylus">
.page
  min-height 80vh

.filters
  display flex
  flex-wrap wrap
  gap .4rem
  margin-bottom 2rem

  button
    font inherit
    font-size .9rem
    cursor pointer
    border 1px solid var(--c-light)
    background white
    color var(--c)
    padding .3rem .7rem
    border-radius 1rem
    transition background-color .15s ease, color .15s ease, border-color .15s ease

    &:hover
      background var(--c-bg)

    &.on
      background var(--c)
      border-color var(--c)
      color white
</style>
