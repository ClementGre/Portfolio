<script setup lang="ts">
// Top of entry and post pages: a back arrow, then where the page sits ("Posts / Title").
// The arrow returns to the previous page of the site when there is one (scroll position included),
// and otherwise goes to the parent, e.g. when the page was opened from a link elsewhere.
const props = defineProps<{ parent: { label: string, to: string }, current: string }>()
const router = useRouter()
const hasHistory = ref(false)
onMounted(() => hasHistory.value = !!window.history.state?.back)

function back(e: MouseEvent) {
  if (!hasHistory.value || e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  router.back()
}
</script>

<template>
  <nav class="crumbs" aria-label="Breadcrumb">
    <NuxtLink :to="parent.to" class="back" :title="hasHistory ? 'Back' : props.parent.label" :aria-label="hasHistory ? 'Back' : props.parent.label" @click="back">
      <Icon name="fa7-solid:arrow-left"/>
    </NuxtLink>
    <ol>
      <li><NuxtLink :to="parent.to">{{ parent.label }}</NuxtLink></li>
      <li aria-current="page">{{ current }}</li>
    </ol>
  </nav>
</template>

<style scoped lang="stylus">
.crumbs
  display flex
  align-items center
  gap 1rem
  font-size .95rem
  color var(--c)
  min-width 0

.back
  display inline-flex
  align-items center
  justify-content center
  flex-shrink 0
  width 2rem
  height 2rem
  border-radius 50%
  color var(--c)
  background var(--c-lighter)
  text-decoration none
  transition background-color .15s ease, transform .15s ease

  &:hover
    background var(--c-light)
    transform translateX(-2px)

ol
  display flex
  align-items center
  min-width 0
  margin 0
  padding 0
  list-style none

li
  white-space nowrap

  & + li
    overflow hidden
    text-overflow ellipsis
    color var(--c-dark)
    opacity .75

    &:before
      content '/'
      margin 0 .5rem
      color var(--c-light)

  a
    color var(--c)
    text-decoration none

    &:hover
      text-decoration underline
</style>
