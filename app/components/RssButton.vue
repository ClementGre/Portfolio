<script setup lang="ts">
// Copies the feed URL instead of opening raw XML, and says so in a small bubble.
// If the browser refuses to copy, the bubble shows the link, selected, to copy by hand.
// Stays a real link: without JavaScript, or with a modifier key, it opens the feed.
const props = withDefaults(defineProps<{ iconOnly?: boolean, icon?: string }>(), { icon: 'ph:rss-simple-bold' })
const { site } = usePortfolio()
const url = `${site.url}/rss.xml`
const state = ref<'idle' | 'copied' | 'manual'>('idle')
const manualInput = ref<HTMLInputElement>()
let timer: ReturnType<typeof setTimeout> | undefined

function legacyCopy() {
  const area = document.createElement('textarea')
  area.value = url
  area.setAttribute('readonly', '')
  area.style.cssText = 'position:fixed;opacity:0;pointer-events:none'
  document.body.appendChild(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  }
  catch {}
  area.remove()
  return ok
}

async function copy(e: MouseEvent) {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  let ok = false
  try {
    await navigator.clipboard.writeText(url)
    ok = true
  }
  catch {
    ok = legacyCopy()
  }
  state.value = ok ? 'copied' : 'manual'
  clearTimeout(timer)
  if (ok) timer = setTimeout(() => state.value = 'idle', 2500)
  else nextTick(() => manualInput.value?.select())
}

// The manual bubble closes on a click elsewhere or Escape
function close(e: Event) {
  if (state.value !== 'manual') return
  if (e instanceof KeyboardEvent ? e.key === 'Escape' : !(e.target as Element).closest?.('.rss')) state.value = 'idle'
}
onMounted(() => {
  document.addEventListener('click', close)
  document.addEventListener('keydown', close)
})
onBeforeUnmount(() => {
  clearTimeout(timer)
  document.removeEventListener('click', close)
  document.removeEventListener('keydown', close)
})
</script>

<template>
  <a href="/rss.xml" class="rss" :class="{ 'icon-only': iconOnly }" title="Copy the RSS feed link" :aria-label="iconOnly ? 'Copy the RSS feed link' : undefined" @click="copy">
    <Icon :name="state === 'copied' ? 'ph:check-bold' : props.icon" class="icon"/>
    <span v-if="!iconOnly" class="label">{{ state === 'copied' ? 'Copied' : 'RSS' }}</span>
    <Transition name="bubble">
      <span v-if="state === 'copied'" class="bubble" role="status">Feed link copied, paste it in your reader</span>
      <span v-else-if="state === 'manual'" class="bubble manual" role="dialog" aria-label="RSS feed link" @click.stop.prevent>
        Copy this link into your reader
        <input ref="manualInput" :value="url" readonly @focus="($event.target as HTMLInputElement).select()">
      </span>
    </Transition>
  </a>
</template>

<style scoped lang="stylus">
.rss
  position relative
  display inline-flex
  align-items center
  gap .25rem
  color inherit
  text-decoration none
  cursor pointer

  &:hover .label
    text-decoration underline

.bubble
  position absolute
  left 50%
  bottom calc(100% + .5rem)
  transform translateX(-50%)
  white-space nowrap
  font-size .8rem
  line-height 1.3
  padding .35rem .6rem
  border-radius .35rem
  background var(--c-darker, unquote('oklch(0.29 0.03 175)'))
  color white
  pointer-events none
  box-shadow 0 4px .8rem hsla(0, 0%, 0%, .15)

  &:after
    content ''
    position absolute
    top 100%
    left 50%
    transform translateX(-50%)
    border 5px solid transparent
    border-top-color var(--c-darker, unquote('oklch(0.29 0.03 175)'))

// In the footer, the bubble sits above the icon at the right edge of the page
.icon-only .bubble
  left auto
  right -.4rem
  transform none
  background white
  color var(--c-darker, unquote('oklch(0.29 0.03 175)'))

  &:after
    left auto
    right .7rem
    transform none
    border-top-color white

.manual
  pointer-events auto
  cursor default
  white-space normal
  width 17rem
  display flex
  flex-direction column
  gap .35rem

  input
    font-family var(--mono)
    font-size .78rem
    width 100%
    padding .3rem .4rem
    border-radius .25rem
    border none
    background white
    color var(--c-darker, unquote('oklch(0.29 0.03 175)'))

.icon-only .manual input
  background var(--c-bg, unquote('oklch(0.965 0.015 175)'))

.bubble-enter-active, .bubble-leave-active
  transition opacity .2s ease, translate .2s ease

.bubble-enter-from, .bubble-leave-to
  opacity 0
  translate 0 4px
</style>
