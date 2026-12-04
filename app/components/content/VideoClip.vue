<script setup lang="ts">
// :video-clip{src="./clip.mp4" title="First ride"}  (short clips kept in Git; use ::you-tube for long videos)
const props = defineProps<{ src: string, title?: string, poster?: string, loop?: boolean }>()
const postPath = inject<string | undefined>('postPath', undefined)
</script>

<template>
  <figure class="clip">
    <video :src="resolvePostMedia(src, postPath)" :poster="resolvePostMedia(poster, postPath)" controls playsinline preload="metadata" :loop="loop"/>
    <figcaption v-if="title">{{ title }}</figcaption>
  </figure>
</template>

<style scoped lang="stylus">
.clip
  margin 1.6em 0

video
  display block
  width 100%
  border-radius .5rem
  background var(--c-darker)

figcaption
  margin-top .5em
  text-align center
  font-size .9rem
  color var(--c)
  font-style italic
</style>
