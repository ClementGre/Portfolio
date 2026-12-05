<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
useHead({ title: props.error.statusCode === 404 ? 'Not found' : 'Error' })
</script>

<template>
  <SiteNav/>
  <section class="band hue" style="--h: 345">
    <div class="container error">
      <h2 class="title">{{ error.statusCode === 404 ? 'Lost piece' : 'Oops' }}</h2>
      <p class="lead">
        {{ error.statusCode === 404 ? 'This page doesn’t fit anywhere in the puzzle.' : error.message }}
      </p>
      <LinkButton href="/" icon="fa7-solid:arrow-left" text="Back home" @click.prevent="clearError({ redirect: '/' })"/>
    </div>
  </section>
  <SiteFooter/>
</template>

<style scoped lang="stylus">
.error
  min-height 50vh
</style>
