<script setup lang="ts">
import type { Entry } from '~/composables/usePortfolio'

const props = defineProps<{ item: Entry, first?: boolean, last?: boolean }>()
const { entryPath, entryColor, hueStyle, status, tag } = usePortfolio()
const years = computed(() => periodYears(props.item.period))
const st = computed(() => status(props.item.status))
</script>

<template>
  <li class="item timeline-item hue" :style="hueStyle(entryColor(item))" data-reveal>
    <div class="piece" :class="{ first, last }" aria-hidden="true">
      <svg viewBox="0 0 100 100" class="shape">
        <!-- A jigsaw piece: a knob on top, a socket at the bottom, so consecutive pieces fit together -->
        <path class="shadow" d="M 6 22 L 40 22 C 43 22 44 19 42 16 A 9 9 0 1 1 58 16 C 56 19 57 22 60 22 L 94 22 Q 100 22 100 28 L 100 94 Q 100 100 94 100 L 60 100 C 57 100 56 97 58 94 A 9 9 0 1 0 42 94 C 44 97 43 100 40 100 L 6 100 Q 0 100 0 94 L 0 28 Q 0 22 6 22 Z"/>
        <path d="M 6 22 L 40 22 C 43 22 44 19 42 16 A 9 9 0 1 1 58 16 C 56 19 57 22 60 22 L 94 22 Q 100 22 100 28 L 100 94 Q 100 100 94 100 L 60 100 C 57 100 56 97 58 94 A 9 9 0 1 0 42 94 C 44 97 43 100 40 100 L 6 100 Q 0 100 0 94 L 0 28 Q 0 22 6 22 Z"/>
      </svg>
      <p class="years">
        <span v-if="years.end" class="end">{{ years.end }}</span>
        <span class="start">{{ years.start }}</span>
      </p>
    </div>
    <NuxtLink :to="entryPath(item)" class="card glow">
      <div class="header">
        <img v-if="item.icon" :src="item.icon" :alt="''" loading="lazy">
        <div v-else class="img-placeholder"><Icon name="fa7-solid:puzzle-piece"/></div>
        <div class="aside">
          <h3>{{ item.title }}</h3>
          <p v-if="item.org" class="org">{{ item.org }}</p>
          <div class="chips">
            <Chip v-if="item.kind === 'project'" :label="st?.label ?? item.status" :color="st?.color" solid/>
            <Chip v-for="t in item.tags" :key="t" :label="tag(t)?.label ?? t" :color="tag(t)?.color"/>
          </div>
        </div>
      </div>
      <p class="tagline">{{ item.tagline }}</p>
      <span class="read">Read more <Icon name="fa7-solid:arrow-right"/></span>
    </NuxtLink>
  </li>
</template>

<style scoped lang="stylus">
.item
  display flex
  align-items center
  gap 1rem

.piece
  position relative
  flex-shrink 0
  width 88px
  height 88px
  transition transform .5s cubic-bezier(.3, 1.6, .5, 1)

  .shape
    position absolute
    inset 0
    width 100%
    height 100%
    fill var(--c)
    overflow visible

    // A copy of the shape, offset and faded, as the shadow
    .shadow
      fill hsla(0, 0%, 0%, .14)
      transform translateY(2.5px)

  .years
    position absolute
    // The solid part of the piece: below the knob's base (22%), above the hole (81%)
    inset 22% 0 19%
    margin 0
    display flex
    flex-direction column
    align-items center
    justify-content center
    color white
    font-weight 700
    font-size 1.05rem
    line-height 1.2

    .end
      opacity .75
      font-size .85em

.item:hover .piece
  transform translateY(-4px) rotate(-3deg)


.card
  flex 1
  min-width 0
  display block
  text-decoration none
  color inherit
  background white
  border-radius .5rem
  box-shadow 0 2px .5rem hsla(0, 0%, 0%, .08)
  padding 1rem 1.1rem
  transition box-shadow .25s ease, transform .25s ease

  &:hover
    box-shadow 0 6px 1.2rem hsla(0, 0%, 0%, .1)
    transform translateY(-2px)

    .read
      opacity 1
      transform none

.header
  display flex
  gap 1rem
  align-items flex-start

  img, .img-placeholder
    width 3.5rem
    height 3.5rem
    flex-shrink 0
    border-radius .4rem
    object-fit contain

  .img-placeholder
    background var(--c-bg)
    display flex
    align-items center
    justify-content center
    color var(--c-mid)
    font-size 1.6rem

h3
  margin 0 0 .1rem
  font-size 1.35rem
  color var(--c-darker)
  overflow-wrap anywhere

.org
  margin 0
  color var(--c)
  font-size .95rem

.chips
  display flex
  flex-wrap wrap
  gap .3rem
  margin-top .35rem

.tagline
  margin .8rem 0 0
  line-height 1.5
  color var(--c-darker)

.read
  display inline-flex
  align-items center
  gap .3rem
  margin-top .5rem
  font-size .9rem
  color var(--c)
  opacity 0
  transform translateX(-6px)
  transition opacity .2s ease, transform .2s ease

@media (max-width: 640px)
  .item
    flex-direction column
    align-items stretch
    gap .5rem

  .piece
    width 70px
    height 70px
    align-self center

    .years
      font-size .85rem

  .read
    opacity 1
    transform none

@media (hover: none)
  .read
    opacity 1
    transform none
</style>
