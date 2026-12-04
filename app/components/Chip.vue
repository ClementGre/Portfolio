<script setup lang="ts">
// A small coloured label. `color` is a palette name from content/config.yaml.
const props = defineProps<{ label: string, color?: string, to?: string, solid?: boolean }>()
const { hueStyle } = usePortfolio()
const NuxtLink = resolveComponent('NuxtLink')
</script>

<template>
  <component :is="to ? NuxtLink : 'span'" :to="to" class="chip hue" :class="{ solid, link: !!to }" :style="hueStyle(color)">
    <slot>{{ label }}</slot>
  </component>
</template>

<style scoped lang="stylus">
.chip
  display inline-flex
  align-items center
  gap .3em
  background-color var(--c-bg)
  color var(--c)
  border 1px solid var(--c-lighter)
  padding .12rem .45rem
  border-radius .25rem
  font-size .8rem
  line-height 1.4
  white-space nowrap
  text-decoration none

  &.solid
    background-color var(--c-lighter)
    border-color var(--c-light)
    color var(--c-darker)

  &.link
    transition background-color .15s ease

    &:hover
      background-color var(--c-light)
</style>
