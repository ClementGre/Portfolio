// Page effects, attached to plain attributes so the server and client render the same markup.
// - data-reveal="0.1": fades the element in when it scrolls into view, after an optional delay in seconds.
// - class="glow": the surface follows the cursor with a soft pastel highlight (styles in main.styl).
export default defineNuxtPlugin((nuxtApp) => {
  const reveal = new IntersectionObserver((items) => {
    for (const item of items) {
      if (!item.isIntersecting) continue
      item.target.classList.add('revealed')
      reveal.unobserve(item.target)
    }
  }, { rootMargin: '0px 0px -8% 0px' })

  const scan = (root: ParentNode = document) => {
    root.querySelectorAll<HTMLElement>('[data-reveal]:not(.revealed)').forEach((el) => {
      const delay = Number(el.dataset.reveal)
      if (delay) el.style.transitionDelay = `${delay}s`
      reveal.observe(el)
    })
  }

  nuxtApp.hook('app:mounted', () => {
    scan()
    new MutationObserver(() => scan()).observe(document.body, { childList: true, subtree: true })
  })

  document.addEventListener('pointermove', (e) => {
    const el = (e.target as Element | null)?.closest?.<HTMLElement>('.glow')
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }, { passive: true })
})
