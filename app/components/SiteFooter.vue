<script setup lang="ts">
const { site } = usePortfolio()
</script>

<template>
  <footer>
    <div class="inner">
      <p>© {{ new Date().getFullYear() }} {{ site.name }}</p>
      <div class="links">
        <!-- All four from Font Awesome, so they share one style and one box -->
        <a :href="site.links.github" target="_blank" rel="me noopener" aria-label="GitHub"><Icon name="fa7-brands:github"/></a>
        <a :href="site.links.linkedin" target="_blank" rel="me noopener" aria-label="LinkedIn"><Icon name="fa7-brands:linkedin"/></a>
        <ContactButton variant="icon" label="Email" icon="fa7-solid:envelope"/>
        <RssButton icon-only icon="fa7-solid:rss"/>
      </div>
    </div>
  </footer>
</template>

<style scoped lang="stylus">
@import '../assets/styles/variables.styl'

footer
  background-color $p-green-darker
  color $p-green-lighter
  padding 1.6rem 1rem

.inner
  width var(--container)
  max-width 100%
  margin 0 auto
  display flex
  align-items center
  justify-content space-between
  gap 1rem

  p
    margin 0
    font-size .95rem
    opacity .8

.links
  display flex
  gap 1rem
  align-items center
  font-size 1.25rem

  // :deep for all: the email and RSS buttons are child components
  :deep(a), :deep(.contact)
    display inline-flex
    align-items center
    justify-content center
    width 1.5rem
    height 1.5rem
    line-height 0
    color $p-green-light
    opacity .8
    transition opacity .2s ease, transform .2s ease

    // Icons default to sitting on the text baseline; centre them in the box instead
    .iconify, svg
      display block
      width 1.15rem
      height 1.15rem

    &:hover
      opacity 1
      transform translateY(-2px)
</style>
