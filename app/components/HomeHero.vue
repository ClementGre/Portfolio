<script setup lang="ts">
const { site } = usePortfolio()

// Rows of the outlined name drifting in the background. The pointer adds a light parallax.
const rows = 7
const hero = ref<HTMLElement>()
const onMove = (e: PointerEvent) => {
  const el = hero.value
  if (!el || e.pointerType !== 'mouse') return
  const r = el.getBoundingClientRect()
  el.style.setProperty('--px', String((e.clientX - r.left) / r.width - .5))
  el.style.setProperty('--py', String((e.clientY - r.top) / r.height - .5))
}
</script>

<template>
  <header ref="hero" class="hero" @pointermove="onMove">
    <div class="name-bg" aria-hidden="true">
      <div v-for="i in rows" :key="i" class="row" :class="{ odd: i % 2 }" :style="{ '--i': i }">
        <span v-for="j in 4" :key="j">Clément Grennerat</span>
      </div>
    </div>
    <div class="container content">
      <h1 class="greeting">
        <span class="hey">Hey,</span>
        I’m <span class="name">Clément<br>Grennerat</span>
      </h1>
      <ul class="headline">
        <li v-for="(part, i) in site.headline" :key="part" :style="{ '--d': `${.35 + i * .12}s` }">{{ part }}</li>
      </ul>
    </div>
  </header>
</template>

<style scoped lang="stylus">
@import '../assets/styles/variables.styl'

.hero
  --px 0
  --py 0
  position relative
  overflow hidden
  height 640px
  max-height 100svh
  min-height 480px
  display flex
  align-items center
  background $bg-white var(--paper)
  box-shadow inset 0 -30px 60px -40px hsla(168, 20%, 20%, .25)

.name-bg
  position absolute
  inset -10% -20%
  display flex
  flex-direction column
  justify-content center
  gap .1em
  transform rotate(-7deg) translate(calc(var(--px) * -18px), calc(var(--py) * -12px))
  transition transform .6s cubic-bezier(.2, .7, .2, 1)
  font-size clamp(4rem, 11vw, 9rem)
  line-height 1
  pointer-events none
  user-select none
  mask-image radial-gradient(ellipse 70% 75% at 50% 50%, black 30%, transparent 100%)

  .row
    display flex
    gap .5em
    white-space nowrap
    animation drift 140s linear infinite
    animation-delay calc(var(--i) * -17s)

    &.odd
      animation-direction reverse
      margin-left -2.5em

    span
      font-weight 700
      color transparent
      -webkit-text-stroke 1px hsla(168, 25%, 45%, .22)

@keyframes drift
  from
    transform translateX(0)
  to
    transform translateX(-50%)

.content
  position relative
  color $p-green
  font-size clamp(3rem, 6.5vw, 4.8rem)

.greeting
  font-size 1em
  font-weight 500
  line-height 1.1
  margin 0
  animation rise .9s cubic-bezier(.2, .7, .2, 1) both

  .hey
    display block

  .name
    color $p-green-dark
    font-weight 700
    background linear-gradient(transparent 72%, hsla(168, 70%, 85%, .8) 72%, hsla(168, 70%, 85%, .8) 92%, transparent 92%)
    background-size 0 100%
    background-repeat no-repeat
    animation highlight 1.1s .6s cubic-bezier(.6, 0, .2, 1) forwards
    -webkit-box-decoration-break clone
    box-decoration-break clone

  &:after
    content ''
    display block
    width 1.2em
    height .06em
    border-radius .03em
    margin-top .18em
    margin-bottom .3em
    background-color $p-green-dark

.headline
  list-style none
  margin 0
  padding 0
  display flex
  flex-wrap wrap
  align-items center
  font-size .3em
  color $p-green-darker
  line-height 1.5

  li
    display inline-flex
    align-items center
    animation rise .8s cubic-bezier(.2, .7, .2, 1) both
    animation-delay var(--d)

    &:first-child
      font-weight 700
      color $p-green-dark

    // Separator: a small pastel puzzle-like diamond
    & + li:before
      content ''
      display inline-block
      width .42em
      height .42em
      margin 0 .8em
      border-radius .1em
      background $p-green-light
      transform rotate(45deg)

@keyframes rise
  from
    opacity 0
    transform translateY(12px)

@keyframes highlight
  to
    background-size 100% 100%

@media (max-width: 720px)
  .headline
    flex-direction column
    align-items flex-start

    li + li:before
      display none

@media (prefers-reduced-motion: reduce)
  .name-bg .row, .greeting, .headline li
    animation none
  .greeting .name
    animation none
    background-size 100% 100%
</style>
