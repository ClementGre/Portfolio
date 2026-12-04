<script setup lang="ts">
const { site } = usePortfolio()

// Rows of the outlined name drifting in the background. The pointer adds a light parallax.
const [first, ...rest] = site.headline
const rows = 14
// The rows take the hues of the page's sections (green, pink, orange) for a little variety
const { config } = usePortfolio()
const rowHues = ['green', 'pink', 'green', 'orange'].map(c => config.palette[c])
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
      <div v-for="i in rows" :key="i" class="row" :class="{ odd: i % 2 }" :style="{ '--i': i, '--row-h': rowHues[i % rowHues.length] }">
        <span v-for="j in 4" :key="j">Clément Grennerat</span>
      </div>
    </div>
    <div class="container content">
      <h1 class="greeting">
        <span class="hey">Hey,</span>
        I’m <span class="name">Clément<br>Grennerat</span>
      </h1>
      <div class="headline-clip">
        <!-- The other items are grouped so that a wrap always happens after the first one first -->
        <ul class="headline">
          <li class="part" style="--d: .35s">{{ first }}</li>
          <li v-if="rest.length" class="rest">
            <span v-for="(part, i) in rest" :key="part" class="part" :style="{ '--d': `${.47 + i * .12}s` }">{{ part }}</span>
          </li>
        </ul>
      </div>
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
  // Paper, over soft washes of the section colours
  background unquote("var(--paper), radial-gradient(45% 60% at 90% 15%, oklch(0.94 0.035 345 / .7), transparent 70%), radial-gradient(40% 55% at 75% 100%, oklch(0.94 0.04 50 / .6), transparent 70%), radial-gradient(55% 70% at 10% 25%, oklch(0.95 0.03 175 / .7), transparent 70%)") $bg-light
  border-bottom 1px solid unquote('oklch(0.9 0.012 85)')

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
  // Fainter behind the text on the left, fading out at the edges
  mask-image unquote('linear-gradient(97deg, rgb(0 0 0 / .4) 20%, rgb(0 0 0 / .55) 45%, black 75%), radial-gradient(ellipse 80% 80% at 55% 50%, black 40%, transparent 100%)')
  mask-composite intersect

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
      font-family var(--outline-serif)
      font-weight 700
      color transparent
      -webkit-text-stroke 1px unquote('oklch(0.5 0.07 var(--row-h) / .3)')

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
    background linear-gradient(transparent 72%, unquote('oklch(0.885 0.06 175 / .8)') 72%, unquote('oklch(0.885 0.06 175 / .8)') 92%, transparent 92%)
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
    margin-top .32em
    margin-bottom .35em
    background-color $p-green-dark

.headline-clip
  overflow-x clip

.headline
  // Every item starts with a diamond, kept in a gutter left of its text. The list is shifted left
  // by that gutter inside .headline-clip, which hides it: an item starting a line shows no diamond.
  --gutter 1.6em
  list-style none
  margin 0 0 0 calc(var(--gutter) * -1)
  padding 0
  display flex
  flex-wrap wrap
  font-size .3em
  color $p-green-darker
  line-height 1.5

  .rest
    display flex
    flex-wrap wrap

  .part
    position relative
    padding-left var(--gutter)
    animation rise .8s cubic-bezier(.2, .7, .2, 1) both
    animation-delay var(--d)

    &:before
      content ''
      position absolute
      left .6em
      top .55em
      width .4em
      height .4em
      border-radius .1em
      background $p-green-light
      transform rotate(45deg)

  > .part
    font-weight 700
    color $p-green-dark

@keyframes rise
  from
    opacity 0
    transform translateY(12px)

@keyframes highlight
  to
    background-size 100% 100%

@media (max-width: 720px)
  // The text spans the whole width on phones: keep the name evenly faint
  .name-bg
    mask-image unquote('radial-gradient(ellipse 80% 80% at 50% 50%, rgb(0 0 0 / .5) 40%, transparent 100%)')

@media (prefers-reduced-motion: reduce)
  .name-bg .row, .greeting, .headline .part
    animation none
  .greeting .name
    animation none
    background-size 100% 100%
</style>
