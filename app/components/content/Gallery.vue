<script setup lang="ts">
// ::gallery
// ![PCB](./pcb.jpg)
// ![Steel case](./case.jpg)
// ::
// Lays its pictures out in justified rows, about three per row, each keeping its own ratio:
// a picture grows in proportion to its ratio, so every picture of a row gets the same height.
// A gallery with a single picture puts its caption beside it. Each picture opens full size on click (ProseImg).
</script>

<template>
  <div class="gallery">
    <slot/>
  </div>
</template>

<style scoped lang="stylus">
.gallery
  margin 1.6em 0
  display flex
  flex-wrap wrap
  align-items flex-start
  gap 1rem .6rem

  :deep(p)
    display contents

  // --ratio comes from ProseImg; 4:3 for pictures whose size is unknown
  :deep(.prose-figure), :deep(.prose-img)
    --r var(--ratio, 1.333)
    flex var(--r) 1 unquote('calc(var(--r) * 8rem)')
    min-width 0
    margin 0

  :deep(img)
    margin 0
    width 100%
    height auto
    aspect-ratio var(--ratio, 4 / 3)
    object-fit cover

// One picture: caption beside it, picture up to two thirds of the width
.gallery:not(:has(.prose-figure ~ .prose-figure, img ~ img, p ~ p)) :deep(.prose-figure)
  display grid
  grid-template-columns 2fr 1fr
  align-items center
  gap 1.4rem

  .caption
    margin 0
    text-align left

@media (max-width: 600px)
  .gallery:not(:has(.prose-figure ~ .prose-figure, img ~ img, p ~ p)) :deep(.prose-figure)
    grid-template-columns 1fr
    gap 0

</style>
