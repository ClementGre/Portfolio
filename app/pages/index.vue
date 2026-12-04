<script setup lang="ts">
const { site, experience, featured, hueStyle } = usePortfolio()
const { data: posts } = await usePosts()
const latest = computed(() => posts.value.slice(0, 3))

useSeoMeta({ title: site.name, ogTitle: site.name })
// Tells search engines who the site is about, and links the profiles to it
useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Person',
  'name': site.name,
  'url': site.url,
  'description': site.description,
  'jobTitle': site.headline[0],
  'sameAs': [site.links.github, site.links.linkedin].filter(Boolean),
}) }] })
</script>

<template>
  <HomeHero/>

  <section class="band white hue" :style="hueStyle('green')">
    <div class="container">
      <h2 class="title" data-reveal>About me</h2>
      <div class="about" :data-reveal="0.1">
        <p>
          I’m a final-year computer science engineering student at <b>INSA Lyon</b>, graduating in 2027.
          I’ve been coding since 2016 and running infrastructure since 2020, and I build products <b>end to end</b>,
          from the interface to the infrastructure behind it. Some of them are used by <b>thousands of people</b>.
        </p>
        <p>
          When I’m not behind a keyboard, I’m usually building one, or something else with wood, steel and electronics.
          This site is where I write about all of it, in more depth than a CV allows.
        </p>
      </div>
      <div class="links" :data-reveal="0.2">
        <LinkButton :href="site.links.github!" text="GitHub" icon="simple-icons:github"/>
        <LinkButton :href="site.links.linkedin!" text="LinkedIn" icon="ph:linkedin-logo-fill"/>
        <ContactButton/>
        <LinkButton href="/about" text="More about me" icon="ph:user"/>
      </div>
    </div>
  </section>

  <section class="band hue" :style="hueStyle('pink')">
    <div class="container">
      <h2 class="title" data-reveal>Projects</h2>
      <p class="lead" data-reveal>
        Apps used by thousands, self-hosted tools I rely on daily, and things I build with my hands. A few highlights:
      </p>
      <div class="grid">
        <div v-for="(item, i) in featured" :key="item.id" :data-reveal="(i % 2) * 0.08">
          <EntryCard :item="item"/>
        </div>
      </div>
      <div class="more">
        <LinkButton href="/projects" text="All projects" icon="ph:arrow-right"/>
      </div>
    </div>
  </section>

  <section class="band hue" :style="hueStyle('orange')">
    <div class="container">
      <h2 class="title" data-reveal>Experience</h2>
      <p class="lead" data-reveal>
        Internships, studies and the student union, where I learned to lead a team and run infrastructure for thousands of members.
      </p>
      <Timeline :items="experience"/>
    </div>
  </section>

  <section v-if="latest.length" class="band hue" :style="hueStyle('green')">
    <div class="container">
      <h2 class="title" data-reveal>Latest posts</h2>
      <div class="posts">
        <div v-for="(post, i) in latest" :key="post.path" :data-reveal="i * 0.06">
          <PostCard :post="post"/>
        </div>
      </div>
      <div class="more">
        <LinkButton href="/posts" text="All posts" icon="ph:arrow-right"/>
      </div>
    </div>
  </section>
</template>

<style scoped lang="stylus">
.about
  color var(--c-darker)
  font-size 1.1rem
  line-height 1.6
  max-width 680px

  p
    margin 0 0 .7rem

.links
  margin-top 1.3rem
  display flex
  gap 1rem
  flex-wrap wrap

.grid
  display grid
  grid-template-columns repeat(2, 1fr)
  gap 1.2rem

  > div
    display flex

    > *
      flex 1

.posts
  display flex
  flex-direction column
  gap 1rem

@media (max-width: 640px)
  .grid
    grid-template-columns 1fr
</style>
