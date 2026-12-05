<script setup lang="ts">
// Markdown images. Paths relative to the post folder (./picture.jpg) are served from /media/posts/<folder>/.
// A title becomes a caption: ![Alt text](./picture.jpg "Caption")
const props = defineProps<{ src: string, alt?: string, title?: string, width?: string | number, height?: string | number }>()
const postPath = inject<string | undefined>('postPath', undefined)
const resolved = computed(() => resolvePostMedia(props.src, postPath))
// Known sizes reserve the picture's space before it loads, and let galleries lay it out by ratio
const size = computed(() => mediaSize(resolved.value))
const w = computed(() => props.width ?? size.value?.[0])
const h = computed(() => props.height ?? size.value?.[1])
const ratio = computed(() => w.value && h.value ? { '--ratio': Number(w.value) / Number(h.value) } : undefined)
</script>

<template>
  <figure v-if="title" class="prose-figure" :style="ratio">
    <img :src="resolved" :alt="alt" :width="w" :height="h" loading="lazy">
    <figcaption>{{ title }}</figcaption>
  </figure>
  <img v-else :src="resolved" :alt="alt" :width="w" :height="h" loading="lazy" class="prose-img" :style="ratio">
</template>

<style scoped lang="stylus">
.prose-figure
  margin 1.6em 0

  figcaption
    margin-top .5em
    text-align center
    font-size .9rem
    color var(--c)
    font-style italic

img
  display block
  margin 1.6em auto
  max-width 100%
  height auto
  border-radius .5rem
  box-shadow 0 2px .8rem hsla(0, 0%, 0%, .08)

.prose-figure img
  margin 0 auto
</style>
