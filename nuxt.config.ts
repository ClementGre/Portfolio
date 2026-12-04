// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: true },

  modules: ['./modules/portfolio', '@nuxt/content', '@nuxt/icon'],

  css: ['~/assets/styles/main.styl'],

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      link: [
        { rel: 'icon', href: '/favicon.ico' },
        { rel: 'alternate', type: 'application/rss+xml', title: 'Clément Grennerat', href: '/rss.xml' },
        { rel: 'preload', href: '/fonts/domine.ttf', as: 'font', type: 'font/ttf', crossorigin: '' },
      ],
      script: [{ innerHTML: "document.documentElement.classList.add('js')" }],
    },
  },

  content: {
    experimental: { sqliteConnector: 'native' },
    build: {
      markdown: {
        highlight: { theme: 'github-light', langs: ['rust', 'swift', 'java', 'c', 'ts', 'js', 'bash', 'yaml', 'json', 'python', 'php', 'vue', 'css', 'html', 'toml', 'dockerfile'] },
        toc: { depth: 3 },
      },
    },
  },

  icon: {
    serverBundle: { collections: ['ph', 'simple-icons', 'fa7-brands', 'fa7-solid'] },
  },

  nitro: {
    prerender: { crawlLinks: true, failOnError: true },
  },
})
