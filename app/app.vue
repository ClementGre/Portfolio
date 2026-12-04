<script setup lang="ts">
const { site } = usePortfolio()
const route = useRoute()
// One address per page for search engines and link previews, without query or hash
const url = computed(() => `${site.url}${route.path === '/' ? '' : route.path.replace(/\/$/, '')}`)

useHead({ link: [{ rel: 'canonical', href: url }] })
useHead({ titleTemplate: t => t && t !== site.name ? `${t} · ${site.name}` : site.name })
useSeoMeta({
  description: site.description,
  ogSiteName: site.name,
  ogType: 'website',
  ogUrl: url,
  ogLocale: 'en_GB',
  twitterCard: 'summary',
})
</script>

<template>
  <SiteNav/>
  <main>
    <NuxtPage/>
  </main>
  <SiteFooter/>
</template>
