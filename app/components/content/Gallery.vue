<script setup lang="ts">
// ::gallery
// ![PCB](./pcb.jpg)
// ![Steel case](./case.jpg)
// ::
// Lays its images out in a grid; click one to view it full size.
const open = ref<string>()
const onClick = (e: MouseEvent) => {
  const img = (e.target as HTMLElement).closest('img')
  if (img) open.value = img.currentSrc || img.src
}
</script>

<template>
  <div class="gallery" @click="onClick">
    <slot/>
  </div>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="lightbox" @click="open = undefined">
        <img :src="open" alt="">
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="stylus">
.gallery
  margin 1.6em 0
  display grid
  grid-template-columns repeat(auto-fill, minmax(12rem, 1fr))
  gap .6rem

  :deep(p)
    display contents

  :deep(figure)
    margin 0

  :deep(img)
    margin 0
    width 100%
    aspect-ratio 4 / 3
    object-fit cover
    cursor zoom-in

.lightbox
  position fixed
  inset 0
  z-index 100
  background unquote('oklch(0.2 0.02 175 / .88)')
  display flex
  align-items center
  justify-content center
  padding 2rem
  cursor zoom-out

  img
    max-width 100%
    max-height 100%
    border-radius .4rem

.fade-enter-active, .fade-leave-active
  transition opacity .2s ease

.fade-enter-from, .fade-leave-to
  opacity 0
</style>
