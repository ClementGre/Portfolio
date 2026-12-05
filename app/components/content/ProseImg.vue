<script setup lang="ts">
// Markdown images. Paths relative to the post folder (./picture.jpg) are served from /media/posts/<folder>/.
// A title becomes a caption: ![Alt text](./picture.jpg "Caption")
// A click opens the picture full size; diagrams (SVG) are shown at least 56rem wide there, scrolling on phones.
// Markdown puts pictures inside a <p>, where <figure> is not allowed (the browser would close the paragraph
// and the page would no longer match what Vue renders), so the figure is made of spans shown as blocks.
const props = defineProps<{ src: string, alt?: string, title?: string, width?: string | number, height?: string | number }>()
const postPath = inject<string | undefined>('postPath', undefined)
const resolved = computed(() => resolvePostMedia(props.src, postPath))
// Known sizes reserve the picture's space before it loads, and let galleries lay it out by ratio
const size = computed(() => mediaSize(resolved.value))
const w = computed(() => props.width ?? size.value?.[0])
const h = computed(() => props.height ?? size.value?.[1])
const ratio = computed(() => w.value && h.value ? { '--ratio': Number(w.value) / Number(h.value) } : undefined)
const vector = computed(() => /\.svg$/i.test(resolved.value ?? ''))

const open = ref(false)
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}
watch(open, (isOpen) => {
  document.documentElement.style.overflow = isOpen ? 'hidden' : ''
  if (isOpen) document.addEventListener('keydown', onKey)
  else document.removeEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  if (open.value) document.documentElement.style.overflow = ''
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <span v-if="title" class="prose-figure" role="figure" :aria-label="title" :style="ratio">
    <img :src="resolved" :alt="alt" :width="w" :height="h" loading="lazy" class="zoomable" tabindex="0" @click="open = true" @keydown.enter="open = true">
    <span class="caption">{{ title }}</span>
  </span>
  <img v-else :src="resolved" :alt="alt" :width="w" :height="h" loading="lazy" class="prose-img zoomable" :style="ratio" tabindex="0" @click="open = true" @keydown.enter="open = true">
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="lightbox" role="dialog" :aria-label="alt" @click="open = false">
        <figure :class="{ vector }">
          <img :src="resolved" :alt="alt">
          <figcaption v-if="title">{{ title }}</figcaption>
        </figure>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="stylus">
.zoomable
  cursor zoom-in

.prose-figure
  display block
  margin 1.6em 0

  .caption
    display block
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

// The page behind stays put; the picture scrolls when it is larger than the screen
.lightbox
  position fixed
  inset 0
  z-index 100
  overflow auto
  display flex
  padding 1.5rem
  background unquote('oklch(0.2 0.02 175 / .9)')
  cursor zoom-out

  figure
    margin auto
    max-width 100%
    max-height 100%
    display flex
    flex-direction column
    align-items center
    gap .6rem

  img
    margin 0
    max-width 100%
    max-height unquote('calc(100vh - 6rem)')
    width auto
    height auto
    border-radius .4rem
    box-shadow none
    object-fit contain

  // Diagrams fill the screen's width, and stay readable on phones by scrolling sideways,
  // with the caption staying in view
  figure.vector
    max-width none
    max-height none
    align-items flex-start

    img
      width unquote('max(calc(100vw - 3rem), 56rem)')
      max-width none
      max-height none
      background white

    figcaption
      position sticky
      left 0
      width unquote('calc(100vw - 3rem)')
      max-width none

  figcaption
    max-width 50rem
    text-align center
    font-size .9rem
    font-style italic
    color white
    opacity .85

.fade-enter-active, .fade-leave-active
  transition opacity .2s ease

.fade-enter-from, .fade-leave-to
  opacity 0
</style>
