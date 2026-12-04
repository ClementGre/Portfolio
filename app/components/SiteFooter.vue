<script setup lang="ts">
const { site } = usePortfolio()
</script>

<template>
  <footer>
    <div class="inner">
      <p>© {{ new Date().getFullYear() }} {{ site.name }}</p>
      <div class="links">
        <a :href="site.links.github" target="_blank" rel="noopener" aria-label="GitHub"><Icon name="simple-icons:github"/></a>
        <a :href="site.links.linkedin" target="_blank" rel="noopener" aria-label="LinkedIn"><Icon name="ph:linkedin-logo-fill"/></a>
        <ContactButton variant="icon" label="Email"/>
        <RssButton icon-only/>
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

  a, :deep(.contact)
    display inline-flex
    color $p-green-light
    opacity .8
    transition opacity .2s ease, transform .2s ease

    &:hover
      opacity 1
      transform translateY(-2px)
</style>
