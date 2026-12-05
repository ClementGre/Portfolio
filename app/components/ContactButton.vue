<script setup lang="ts">
// Opens a small dialog with my email address, a copy button and a mail link.
// The address is not in the page: it is decoded from site.emailKey when the dialog opens.
const props = withDefaults(defineProps<{ variant?: 'button' | 'inline' | 'icon', label?: string, icon?: string }>(), {
  icon: 'fa7-solid:envelope',
  variant: 'button',
  label: 'Email',
})
const { site } = usePortfolio()
const dialog = ref<HTMLDialogElement>()
const titleId = useId()
const email = ref('')
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

function decode() {
  if (!site.emailKey) return ''
  const bytes = Uint8Array.from(atob(site.emailKey), c => c.charCodeAt(0))
  return [...new TextDecoder().decode(bytes)].reverse().join('')
}

function open() {
  email.value ||= decode()
  copied.value = false
  dialog.value?.showModal()
}

async function copy() {
  try {
    await navigator.clipboard.writeText(email.value)
  }
  catch {
    // Clipboard refused: select the address so it can be copied by hand
    const range = document.createRange()
    const node = dialog.value?.querySelector('.address')
    if (!node) return
    range.selectNodeContents(node)
    getSelection()?.removeAllRanges()
    getSelection()?.addRange(range)
    return
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => copied.value = false, 2500)
}

// A click on the backdrop (the dialog element itself, outside its content) closes it
function onDialogClick(e: MouseEvent) {
  if (e.target === dialog.value) dialog.value?.close()
}
onBeforeUnmount(() => clearTimeout(timer))

// The dialog is rendered in <body> once the page is running: the button can sit inside a paragraph,
// where a <dialog> is not allowed, and the address is only decoded in the browser anyway
const mounted = ref(false)
onMounted(() => mounted.value = true)
</script>

<template>
  <button v-if="site.emailKey" type="button" class="contact" :class="variant" :aria-label="variant === 'icon' ? label : undefined" :title="variant === 'icon' ? label : undefined" @click="open">
    <Icon v-if="variant !== 'inline'" :name="props.icon" class="icon"/>
    <span v-if="variant !== 'icon'">{{ props.label }}</span>
  </button>
  <Teleport v-if="mounted && site.emailKey" to="body">
  <dialog ref="dialog" class="contact-dialog" :aria-labelledby="titleId" @click="onDialogClick">
    <div class="inner">
      <button type="button" class="close" aria-label="Close" @click="dialog?.close()"><Icon name="fa7-solid:xmark"/></button>
      <p :id="titleId" class="title">Write to me</p>
      <p class="hint">Questions, ideas or opportunities: send me an email.</p>
      <p class="address">{{ email }}</p>
      <div class="actions">
        <button type="button" class="action" @click="copy">
          <Icon :name="copied ? 'fa7-solid:check' : 'fa7-solid:copy'"/>{{ copied ? 'Copied' : 'Copy address' }}
        </button>
        <a v-if="email" :href="`mailto:${email}`" class="action primary">
          <Icon name="fa7-solid:paper-plane"/>Open mail app
        </a>
      </div>
    </div>
  </dialog>
  </Teleport>
</template>

<style scoped lang="stylus">
@import '../assets/styles/variables.styl'

.contact
  font inherit
  cursor pointer
  border none
  display inline-flex
  align-items center
  gap .4rem

  &.button
    background-color var(--c-lighter, $p-green-lighter)
    color var(--c, $p-green)
    padding .4rem .65rem
    border-radius .25rem
    font-size .95rem
    transition background-color .15s ease, color .15s ease, transform .15s ease

    &:hover
      background-color var(--c-light, $p-green-light)
      color var(--c-darker, $p-green-darker)
      transform translateY(-1px)

  &.inline
    background none
    padding 0
    color var(--c-darker, $p-green-darker)
    text-decoration underline
    text-underline-offset 3px

  &.icon
    background none
    padding 0
    color inherit
    font-size inherit

.contact-dialog
  border none
  padding 0
  border-radius .8rem
  width unquote('min(26rem, calc(100vw - 2rem))')
  background $bg-white var(--paper)
  color $text-dark
  box-shadow 0 20px 3rem unquote('oklch(0.29 0.03 175 / .25)')

  &::backdrop
    background unquote('oklch(0.29 0.03 175 / .35)')
    backdrop-filter blur(3px)

  &[open]
    animation pop .25s cubic-bezier(.2, .7, .2, 1)

.inner
  position relative
  padding 1.6rem 1.5rem 1.4rem

.close
  position absolute
  top .7rem
  right .7rem
  width 2rem
  height 2rem
  border none
  border-radius 50%
  background none
  color $p-green
  cursor pointer
  font-size 1.1rem
  display flex
  align-items center
  justify-content center

  &:hover
    background $p-green-lighter

.title
  margin 0
  font-size 1.35rem
  font-weight 700
  color $p-green-darker

.hint
  margin .4rem 0 1.1rem
  color $p-green
  font-size .95rem
  line-height 1.5

.address
  margin 0
  padding .7rem .8rem
  border-radius .4rem
  background $p-green-bg
  border 1px solid $p-green-lighter
  color $p-green-darker
  font-size 1.05rem
  overflow-wrap anywhere
  user-select all

.actions
  display flex
  flex-wrap wrap
  gap .6rem
  margin-top 1rem

.action
  font inherit
  font-size .95rem
  display inline-flex
  align-items center
  gap .4rem
  padding .45rem .75rem
  border-radius .3rem
  border 1px solid $p-green-light
  background white
  color $p-green-dark
  text-decoration none
  cursor pointer
  transition background-color .15s ease

  &:hover
    background $p-green-bg

  &.primary
    background $p-green
    border-color $p-green
    color white

    &:hover
      background $p-green-dark

@keyframes pop
  from
    opacity 0
    transform translateY(8px) scale(.98)

@media (prefers-reduced-motion: reduce)
  .contact-dialog[open]
    animation none
</style>
