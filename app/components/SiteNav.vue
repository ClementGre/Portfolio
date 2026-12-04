<script setup lang="ts">
const route = useRoute()
const { site } = usePortfolio()
const links = [
  { to: '/projects', label: 'Projects' },
  { to: '/posts', label: 'Posts' },
  { to: '/about', label: 'About' },
]
const isHome = computed(() => route.path === '/')
const active = (to: string) => route.path === to || route.path.startsWith(`${to}/`)
  || (to === '/about' && route.path.startsWith('/experience/'))
</script>

<template>
  <nav :class="{ home: isHome }">
    <div class="inner">
      <NuxtLink to="/" class="brand" :aria-label="`${site.name}, home`">
        <span class="initials">CG</span>
        <span class="name">{{ site.name }}</span>
      </NuxtLink>
      <div class="links">
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" :class="{ active: active(l.to) }">{{ l.label }}</NuxtLink>
      </div>
    </div>
  </nav>
</template>

<style scoped lang="stylus">
@import '../assets/styles/variables.styl'

nav
  position sticky
  top 0
  z-index 50
  background unquote('oklch(0.985 0.005 85 / .82)')
  backdrop-filter blur(10px) saturate(1.4)
  border-bottom 1px solid hsla(0, 0%, 0%, .06)

  &.home
    position absolute
    left 0
    right 0
    background transparent
    backdrop-filter none
    border-bottom none

    .brand .name
      opacity 0

.inner
  width var(--container)
  max-width calc(100vw - 2em)
  margin 0 auto
  height 3.6rem
  display flex
  align-items center
  justify-content space-between
  gap 1rem

.brand
  display flex
  align-items center
  gap .6rem
  text-decoration none
  color $p-green-darker

  .initials
    font-family var(--outline)
    font-weight 700
    font-size 1.15rem
    letter-spacing -.02em
    color transparent
    -webkit-text-stroke 1px $p-green-dark
    transition color .3s ease

  &:hover .initials
    color $p-green-light

  .name
    font-weight 700
    transition opacity .3s ease

.links
  display flex
  gap .3rem

  a
    position relative
    text-decoration none
    color $p-green-dark
    padding .4rem .7rem
    border-radius .3rem
    transition background-color .2s ease, color .2s ease

    &:hover
      background-color $p-green-lighter
      color $p-green-darker

    &.active:after
      content ''
      position absolute
      left .7rem
      right .7rem
      bottom .15rem
      height 2px
      border-radius 1px
      background $p-green

@media (max-width: 560px)
  .brand .name
    display none
</style>
