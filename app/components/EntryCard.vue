<script setup lang="ts">
import type { Entry } from '~/composables/usePortfolio'

const props = defineProps<{ item: Entry }>()
const { entryPath, entryColor, hueStyle, status, tag } = usePortfolio()
const st = computed(() => status(props.item.status))
</script>

<template>
  <NuxtLink :to="entryPath(item)" class="entry-card hue glow" :style="hueStyle(entryColor(item))">
    <div class="top">
      <img v-if="item.icon" :src="item.icon" alt="" loading="lazy">
      <div v-else class="img-placeholder"><Icon name="fa7-solid:puzzle-piece"/></div>
      <Chip :label="st?.label ?? item.status" :color="st?.color" solid/>
    </div>
    <h3>{{ item.title }}</h3>
    <p class="tagline">{{ item.tagline }}</p>
    <div class="bottom">
      <div class="chips">
        <Chip v-for="t in item.tags.slice(0, 3)" :key="t" :label="tag(t)?.label ?? t" :color="tag(t)?.color"/>
      </div>
      <Icon name="fa7-solid:arrow-up-right-from-square" class="arrow"/>
    </div>
  </NuxtLink>
</template>

<style scoped lang="stylus">
.entry-card
  display flex
  flex-direction column
  text-decoration none
  color inherit
  background white
  border-radius .6rem
  padding 1.1rem 1.2rem
  box-shadow 0 2px .5rem hsla(0, 0%, 0%, .07)
  border-top 4px solid var(--c-light)
  transition box-shadow .25s ease, transform .25s ease

  &:hover
    transform translateY(-3px)
    box-shadow 0 8px 1.5rem hsla(0, 0%, 0%, .1)

    .arrow
      transform translate(2px, -2px)
      color var(--c)

.top
  display flex
  justify-content space-between
  align-items flex-start

  img, .img-placeholder
    width 3rem
    height 3rem
    border-radius .4rem
    object-fit contain

  .img-placeholder
    background var(--c-bg)
    display flex
    align-items center
    justify-content center
    color var(--c-mid)
    font-size 1.4rem

h3
  margin .8rem 0 .3rem
  font-size 1.3rem
  color var(--c-darker)
  overflow-wrap anywhere

.tagline
  margin 0 0 1rem
  color var(--c-dark)
  line-height 1.5
  flex 1

.bottom
  display flex
  align-items flex-end
  justify-content space-between
  gap .5rem

.chips
  display flex
  flex-wrap wrap
  gap .3rem

.arrow
  font-size 1.3rem
  color var(--c-mid)
  flex-shrink 0
  transition transform .2s ease, color .2s ease
</style>
