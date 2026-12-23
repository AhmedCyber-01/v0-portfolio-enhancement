"use client"

import { useEffect } from "react"

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const smooth = (t: number) => t * t * (3 - 2 * t)
const SIGNS = "01#$%&/<>=+*{}[]"

/* Everything on the page that moves. Without it the page is simply still. */
export function Motion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const root = document.querySelector<HTMLElement>("main")
    if (!root) return
    const all = <T extends HTMLElement>(q: string) => [...root.querySelectorAll<T>(q)]
    root.classList.add("moving")

    /* 1. entrances: play once when something scrolls in */
    const decoding = new Map<HTMLElement, { text: string; start: number }>()
    const io = new IntersectionObserver(
      (entries) =>
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const el = e.target as HTMLElement
            el.style.setProperty("--wait", `${i * 110}ms`)
            el.classList.remove("wait")
            el.classList.add("seen")
            el.querySelectorAll<HTMLElement>(".decode").forEach((d) =>
              decoding.set(d, { text: d.textContent ?? "", start: performance.now() + i * 110 }),
            )
            io.unobserve(el)
          }),
      { rootMargin: "0px 0px -6% 0px" },
    )
    all("[data-reveal]").forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) return
      el.classList.add("wait")
      io.observe(el)
    })

    /* 2. things tied to the scroll position */
    const lit = all(".lit").map((el) => ({ el, words: [...el.querySelectorAll("span")], on: -1 }))
    const jobs = all(".jobs article")
    const bands = all(".band").map((el, i) => ({ el, dir: i % 2 ? 1 : -1, x: 0 }))

    const hero = root.querySelector<HTMLElement>(".hero")
    const beacon = root.querySelector<HTMLElement>(".beacon")

    /* 3. the letters of my name get heavier near the mouse */
    const letters = all(".hero h1 b")
    const mouse = { x: -999, y: -999 }
    const heavy = letters.map(() => 0)

    let y = window.scrollY
    let then = performance.now()
    let raf = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - then) / 1000, 0.05)
      then = now
      const before = y
      y += (window.scrollY - y) * (1 - Math.exp(-dt * 10))
      const speed = dt ? (y - before) / dt : 0
      const vh = window.innerHeight

      // the landing page fades back while the lighthouse comes up through it
      if (y < vh * 1.3) {
        const gone = clamp(y / vh)
        hero?.style.setProperty("--gone", smooth(clamp(gone / 0.85)).toFixed(4))
        beacon?.style.setProperty("--near", smooth(clamp((gone - 0.08) / 0.7)).toFixed(4))
      }

      for (const block of lit) {
        const r = block.el.getBoundingClientRect()
        const p = clamp((vh * 0.84 - r.top) / (vh * 0.26 + r.height * 0.8))
        const on = Math.round(p * block.words.length)
        if (on !== block.on) block.words.forEach((word, i) => word.classList.toggle("on", i < on))
        block.on = on
      }
      for (const job of jobs) {
        const r = job.getBoundingClientRect()
        job.style.setProperty("--p", String(clamp((vh * 0.8 - r.top) / (r.height * 0.9))))
      }
      for (const band of bands) {
        const r = band.el.getBoundingClientRect()
        if (r.bottom < -200 || r.top > vh + 200) continue
        const loop = (band.el.firstElementChild as HTMLElement).offsetWidth
        band.x = (((band.x + (55 + Math.abs(speed) * 0.35) * dt * band.dir) % loop) - loop) % loop
        band.el.style.transform = `translate3d(${band.x}px,0,0) skewX(${Math.max(-14, Math.min(14, speed * -0.006))}deg)`
      }
      for (const [el, { text, start }] of decoding) {
        const done = Math.max(0, (now - start) / 900) * (text.length + 6)
        el.textContent = [...text]
          .map((c, i) => (c === " " || i < done - 6 ? c : SIGNS[(i * 7 + Math.floor(now / 45)) % SIGNS.length]))
          .join("")
        if (done > text.length + 6) {
          el.textContent = text
          decoding.delete(el)
        }
      }
      if (window.scrollY < vh) {
        letters.forEach((el, i) => {
          const r = el.getBoundingClientRect()
          const d = Math.hypot(r.left + r.width / 2 - mouse.x, r.top + r.height / 2 - mouse.y)
          heavy[i] += (smooth(clamp(1 - d / 210)) - heavy[i]) * (1 - Math.exp(-dt * 8))
          el.style.setProperty("--near", heavy[i].toFixed(3))
        })
      }
    }
    raf = requestAnimationFrame(frame)

    /* 4. project pictures tilt towards the mouse */
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      const lab = (e.target as Element).closest?.<HTMLElement>(".lab")
      const shot = lab?.querySelector<HTMLElement>(".shot")
      if (!shot) return
      const r = shot.getBoundingClientRect()
      shot.style.setProperty("--x", `${e.clientX - r.left}px`)
      shot.style.setProperty("--y", `${e.clientY - r.top}px`)
      lab!.style.setProperty("--rx", `${clamp((e.clientY - r.top) / r.height) * -12 + 6}deg`)
      lab!.style.setProperty("--ry", `${clamp((e.clientX - r.left) / r.width) * 18 - 9}deg`)
    }
    document.addEventListener("pointermove", onMove)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener("pointermove", onMove)
      root.classList.remove("moving")
    }
  }, [])
  return null
}
