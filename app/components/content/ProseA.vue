<script setup lang="ts">
// Markdown links. Links to other sites and to files open in a new tab;
// links between pages of this site stay in the same tab.
// Nuxt Content marks every external link nofollow: `rel` is declared here so that it is replaced,
// not passed on, since I vouch for the sites I link to.
const props = defineProps<{ href?: string, target?: string, rel?: string }>()
const newTab = computed(() => props.target === '_blank' || opensInNewTab(props.href))
</script>

<template>
  <NuxtLink :href="href" :target="newTab ? '_blank' : target" :rel="newTab ? 'noopener' : undefined">
    <slot/>
  </NuxtLink>
</template>
