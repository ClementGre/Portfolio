<script setup lang="ts">
const { site, experience, hueStyle } = usePortfolio()
useSeoMeta({ title: 'About', ogTitle: 'About', description: site.description })
</script>

<template>
  <section class="band white hue" :style="hueStyle('green')">
    <div class="container">
      <h2 class="title">About me</h2>
      <div class="about">
        <p>
          I’m a final-year computer science engineering student at <b>INSA Lyon</b>, graduating in 2027.
          I’ve been coding since 2016 and running infrastructure since 2020. I build products <b>end to end</b>,
          from the interface to the infrastructure behind it.
        </p>
        <p>
          At <b>Inria</b>, I rewrote the core of a Python HPC cluster scheduler in Rust and made it up to 100× faster.
          At <b>Wavestone</b>, I worked on LLM inference observability and learned how large companies work:
          working with major clients, synthesising information, communicating clearly.
          Before that, I spent a year and a half leading the INSA Lyon <b>student union’s IT department</b>, a team of 15 people.
        </p>
        <p>
          On the side, I maintain open-source apps used by thousands of people, self-host most of what I use,
          and build things with my hands: keyboards, a wooden onewheel, and whatever comes next.
        </p>
      </div>
      <div class="links">
        <LinkButton :href="site.links.github!" text="GitHub" icon="fa7-brands:github"/>
        <LinkButton :href="site.links.linkedin!" text="LinkedIn" icon="fa7-brands:linkedin"/>
        <ContactButton/>
        <LinkButton :href="site.links.resume!" text="Resume (PDF)" icon="fa7-solid:file-lines"/>
      </div>
    </div>
  </section>
  <section id="experience" class="band hue" :style="hueStyle('orange')">
    <div class="container">
      <h2 class="title">Experience</h2>
      <p class="lead">Studies, internships and associations.</p>
      <Timeline :items="experience"/>
    </div>
  </section>
</template>

<style scoped lang="stylus">
.about
  color var(--c-darker)
  font-size 1.1rem
  line-height 1.65
  max-width 700px

  p
    margin 0 0 .8rem

.links
  margin-top 1.3rem
  display flex
  gap 1rem
  flex-wrap wrap
</style>
