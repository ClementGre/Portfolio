<script setup lang="ts">
import type { Entry } from '~/composables/usePortfolio'

defineProps<{ items: Entry[] }>()
</script>

<template>
  <ol class="timeline">
    <TimelineItem v-for="(item, i) in items" :key="item.id" :item="item" :first="i === 0" :last="i === items.length - 1"/>
  </ol>
</template>

<style scoped lang="stylus">
.timeline
  list-style none
  margin 0
  padding 0
  position relative
  display flex
  flex-direction column
  gap 1.5rem

  // The spine the pieces hang on
  &:before
    content ''
    position absolute
    top 2rem
    bottom 2rem
    left 43px
    width 0
    border-left 2px dashed var(--c-light)

// On phones the pieces are centred above their cards, and the spine runs down the middle, behind the cards
@media (max-width: 640px)
  .timeline:before
    left calc(50% - 1px)
</style>
