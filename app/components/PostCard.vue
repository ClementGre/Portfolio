<script setup lang="ts">
import type { PostMeta } from '~/composables/usePortfolio'

const props = defineProps<{ post: PostMeta, hideEntries?: boolean }>()
const { type, entryById, entryPath, entryColor, hueStyle } = usePortfolio()
const t = computed(() => type(props.post.type))
const linked = computed(() => props.post.entries.map(entryById).filter(e => !!e))
const cover = computed(() => resolvePostMedia(props.post.cover, props.post.path))
const minutes = computed(() => readingMinutes(props.post.path))
</script>

<template>
  <article class="post-card hue glow" :style="hueStyle(t?.color)">
    <NuxtLink :to="post.path" class="cover-link" :aria-label="post.title"/>
    <img v-if="cover" :src="cover" alt="" class="cover" loading="lazy">
    <div class="body">
      <p class="meta">
        <Chip :label="t?.label ?? post.type" :color="t?.color" solid/>
        <time :datetime="String(post.date).slice(0, 10)">{{ formatDate(post.date) }}</time>
        <span v-if="isRetrospective(post)" class="retro">· written {{ formatDate(post.written!, false) }}</span>
        <span v-if="minutes" class="minutes" :title="`About ${minutes} minute${minutes > 1 ? 's' : ''} to read`"><Icon name="fa7-solid:clock"/>{{ minutes }} min</span>
      </p>
      <h3>{{ post.title }}</h3>
      <p v-if="post.summary" class="summary">{{ post.summary }}</p>
      <div v-if="!hideEntries && linked.length" class="entries">
        <Chip v-for="e in linked" :key="e.id" :label="e.title" :color="entryColor(e)" :to="entryPath(e)">
          <Icon name="fa7-solid:puzzle-piece"/>{{ e.title }}
        </Chip>
      </div>
    </div>
  </article>
</template>

<style scoped lang="stylus">
.post-card
  position relative
  display flex
  gap 1.2rem
  background white
  border-radius .6rem
  padding 1.1rem 1.2rem
  box-shadow 0 2px .5rem hsla(0, 0%, 0%, .07)
  transition box-shadow .25s ease, transform .25s ease

  &:hover
    transform translateY(-2px)
    box-shadow 0 8px 1.5rem hsla(0, 0%, 0%, .1)

    h3
      text-decoration-color var(--c-light)

// The whole card is clickable, while the entry chips stay separate links above it
.cover-link
  position absolute
  inset 0
  z-index 1
  border-radius inherit

.cover
  width 8rem
  height 6rem
  object-fit cover
  border-radius .4rem
  flex-shrink 0

.body
  flex 1
  min-width 0

.meta
  margin 0
  display flex
  align-items center
  flex-wrap wrap
  gap .5rem
  font-size .85rem
  color var(--c)

// Pushed to the right end of the meta line, which spans the card
.minutes
  margin-left auto
  display inline-flex
  align-items center
  gap .25rem
  white-space nowrap

h3
  margin .45rem 0 .3rem
  font-size 1.2rem
  line-height 1.35
  color var(--c-darker)
  text-decoration underline
  text-decoration-color transparent
  text-decoration-thickness 2px
  text-underline-offset 3px
  transition text-decoration-color .2s ease

.summary
  margin 0
  color unquote('oklch(0.28 0.01 70)')
  line-height 1.55

.entries
  position relative
  z-index 2
  display flex
  flex-wrap wrap
  gap .35rem
  margin-top .7rem

@media (max-width: 560px)
  .post-card
    flex-direction column

  .cover
    width 100%
    height 10rem
</style>
