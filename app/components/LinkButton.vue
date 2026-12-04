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
  background-color var(--c-lighter, hsla(168, 70%, 90%, 1))
  color var(--c, hsla(168, 20%, 32%, 1))
  padding .4rem .65rem
  border-radius .25rem
  font-size .95rem
  transition background-color .15s ease, color .15s ease, transform .15s ease

  &:hover
    background-color var(--c-light, hsla(168, 70%, 85%, 1))
    color var(--c-darker, hsla(168, 11%, 18%, 1))
    transform translateY(-1px)

  .icon
    font-size 1.05em
</style>
