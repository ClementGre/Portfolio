<script setup lang="ts">
const props = defineProps<{ href: string, text: string, icon?: string }>()
const external = computed(() => /^https?:\/\//.test(props.href))
</script>

<template>
  <NuxtLink :to="href" :target="external ? '_blank' : undefined" :rel="external ? 'noopener' : undefined" class="link-button">
    <Icon v-if="icon" :name="icon" class="icon"/>
    <span>{{ text }}</span>
  </NuxtLink>
</template>

<style scoped lang="stylus">
.link-button
  display inline-flex
  align-items center
  gap .4rem
  text-decoration none
  background-color var(--c-lighter, oklch(0.925 0.036 175))
  color var(--c, oklch(0.48 0.075 175))
  padding .4rem .65rem
  border-radius .25rem
  font-size .95rem
  transition background-color .15s ease, color .15s ease, transform .15s ease

  &:hover
    background-color var(--c-light, oklch(0.885 0.06 175))
    color var(--c-darker, oklch(0.29 0.03 175))
    transform translateY(-1px)

  .icon
    font-size 1.05em
</style>
