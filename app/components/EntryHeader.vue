<script setup lang="ts">
import type { Entry } from '~/composables/usePortfolio'

const props = defineProps<{ item: Entry }>()
const { status, tag } = usePortfolio()
const st = computed(() => status(props.item.status))
const linkIcon = (url: string) =>
  url.includes('github.com') ? 'fa7-brands:github'
    : url.includes('reddit.com') ? 'fa7-brands:reddit-alien'
      : url.includes('youtube.com') ? 'fa7-brands:youtube'
        : 'fa7-solid:arrow-up-right-from-square'
</script>

<template>
  <header class="entry-header">
    <div class="title-row">
      <img v-if="item.icon" :src="item.icon" alt="" class="icon">
      <div>
        <p v-if="item.org" class="org">{{ item.org }}</p>
        <h1>{{ item.title }}</h1>
      </div>
    </div>
    <p class="tagline">{{ item.tagline }}</p>
    <div class="meta">
      <Chip :label="st?.label ?? item.status" :color="st?.color" solid/>
      <span class="period"><Icon name="fa7-solid:calendar"/>{{ formatPeriod(item.period) }}</span>
      <Chip v-for="t in item.tags" :key="t" :label="tag(t)?.label ?? t" :color="tag(t)?.color" :to="item.kind === 'project' ? `/projects?tag=${t}` : undefined"/>
    </div>
    <div v-if="item.links.length" class="links">
      <LinkButton v-for="l in item.links" :key="l.url" :href="l.url" :text="l.label" :icon="linkIcon(l.url)"/>
    </div>
  </header>
</template>

<style scoped lang="stylus">
.entry-header
  padding 1rem 0 .5rem

.title-row
  display flex
  align-items center
  gap 1.2rem

.icon
  width 4.5rem
  height 4.5rem
  flex-shrink 0
  border-radius .6rem
  // Icons that aren't square or opaque keep their shape, and the shadow follows it
  object-fit contain
  filter unquote('drop-shadow(0 2px .3rem hsla(0, 0%, 0%, .12))')

.org
  margin 0
  color var(--c)
  font-size 1.05rem

h1
  margin 0
  font-size clamp(2rem, 5vw, 2.8rem)
  line-height 1.15
  color var(--c-darker)
  overflow-wrap anywhere

.tagline
  margin 1rem 0
  font-size 1.2rem
  line-height 1.5
  color var(--c-dark)
  max-width 640px

.meta
  display flex
  flex-wrap wrap
  align-items center
  gap .45rem

.period
  display inline-flex
  align-items center
  gap .35rem
  color var(--c)
  font-size .9rem
  margin-right .3rem

.links
  margin-top 1.3rem
  display flex
  flex-wrap wrap
  gap .7rem
</style>
