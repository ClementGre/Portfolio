<script setup lang="ts">
// ::you-tube{id="TlnMwqFfVYE" title="Server tour"}
// Shows the thumbnail and only loads YouTube (privacy-enhanced mode) on click.
const props = defineProps<{ id: string, title?: string, start?: number | string }>()
const playing = ref(false)
const src = computed(() => `https://www.youtube-nocookie.com/embed/${props.id}?autoplay=1&rel=0${props.start ? `&start=${props.start}` : ''}`)
</script>

<template>
  <figure class="youtube">
    <div class="frame">
      <iframe v-if="playing" :src="src" :title="title ?? 'YouTube video'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen/>
      <button v-else type="button" :aria-label="`Play ${title ?? 'video'}`" @click="playing = true">
        <img :src="`https://i.ytimg.com/vi/${id}/hqdefault.jpg`" alt="" loading="lazy">
        <span class="play"><Icon name="fa7-solid:play"/></span>
      </button>
    </div>
    <figcaption v-if="title">{{ title }}</figcaption>
  </figure>
</template>

<style scoped lang="stylus">
.youtube
  margin 1.6em 0

.frame
  position relative
  aspect-ratio 16 / 9
  border-radius .5rem
  overflow hidden
  background var(--c-darker)
  box-shadow 0 2px .8rem hsla(0, 0%, 0%, .1)

  iframe, button
    position absolute
    inset 0
    width 100%
    height 100%
    border 0

  button
    padding 0
    cursor pointer
    background none

    img
      width 100%
      height 100%
      object-fit cover
      border-radius 0
      margin 0
      transition transform .4s ease, filter .4s ease

    &:hover img
      transform scale(1.03)
      filter saturate(1.1)

  .play
    position absolute
    left 50%
    top 50%
    transform translate(-50%, -50%)
    width 4.2rem
    height 4.2rem
    border-radius 50%
    background hsla(0, 0%, 100%, .9)
    color var(--c)
    display flex
    align-items center
    justify-content center
    font-size 1.8rem
    box-shadow 0 4px 1rem hsla(0, 0%, 0%, .2)
    transition transform .2s ease

  button:hover .play
    transform translate(-50%, -50%) scale(1.08)

figcaption
  margin-top .5em
  text-align center
  font-size .9rem
  color var(--c)
  font-style italic
</style>
