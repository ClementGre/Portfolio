<script setup lang="ts">
const { site } = usePortfolio()

useHead({ titleTemplate: t => t && t !== site.name ? `${t} · ${site.name}` : site.name })
useSeoMeta({
  description: site.description,
  ogSiteName: site.name,
  ogType: 'website',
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
