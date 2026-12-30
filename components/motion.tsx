"use client"

import { useEffect } from "react"

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const easeOut = (t: number) => 1 - (1 - t) ** 3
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

    // things that slide in from a side. Where they rest is measured without the slide itself.
    const slides = all("[data-slide]").map((el) => ({ el, from: el.dataset.slide, top: 0, off: -1 }))
    const measure = () => {
      const lowest = document.documentElement.scrollHeight - window.innerHeight * 0.53 // so the last ones arrive too
      for (const slide of slides) {
        let top = 0
        for (let el: HTMLElement | null = slide.el; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop
        // on Beacon-Tower everything is in place once the section fills the screen
        const beacon = slide.el.closest<HTMLElement>(".beacon")
        slide.top = Math.min(top, lowest, beacon ? beacon.offsetTop + window.innerHeight * 0.54 : top)
      }
    }
    const watcher = new ResizeObserver(measure)
    watcher.observe(root)

    /* 3. the letters of my name get heavier near the mouse */
    const letters = all(".hero h1 b")
    const mouse = { x: -999, y: -999 }
    const heavy = letters.map(() => 0)

    /* 4. my name types itself, rests, deletes itself and starts again */
    const h1 = root.querySelector<HTMLElement>(".hero h1")
    const [TYPE, REST, DELETE, GAP] = [0.1, 7, 0.045, 0.5] // seconds: per letter, whole, per letter, empty
    const typing = letters.length * TYPE
    const deleting = letters.length * DELETE
    let clock = -GAP
    let typed = -1
    const typeName = (dt: number) => {
      clock += dt
      const t = clock < 0 ? 0 : clock % (typing + REST + deleting + GAP)
      const rest = t - typing
      let count = Math.min(letters.length, Math.floor(t / TYPE) + (clock < 0 ? 0 : 1))
      if (rest > REST) count = Math.max(0, letters.length - Math.floor((rest - REST) / DELETE) - 1)
      h1?.classList.toggle("blink", rest > 0 && rest < REST && rest % 1.06 > 0.6)
      if (count === typed) return
      typed = count
      letters.forEach((el, i) => {
        el.classList.toggle("untyped", i >= count)
        el.classList.toggle("caret", i === Math.max(0, count - 1))
      })
    }
    typeName(0)
    h1?.classList.add("typing")

    /* 5. the mouse wheel glides instead of jumping. Touch keeps its own scrolling. */
    const wheel = { on: false, to: 0, mid: 0, at: 0 }
    const onWheel = (e: WheelEvent) => {
      const sideways = e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)
      const box = (e.target as Element).closest?.("textarea")
      if (e.ctrlKey || sideways || e.defaultPrevented || (box && box.scrollHeight > box.clientHeight)) return
      e.preventDefault()
      if (!wheel.on) Object.assign(wheel, { on: true, to: window.scrollY, mid: window.scrollY, at: window.scrollY })
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1
      const end = document.documentElement.scrollHeight - window.innerHeight
      wheel.to = Math.min(end, Math.max(0, wheel.to + e.deltaY * unit))
    }
    const letGo = () => (wheel.on = false)
    const glide = (dt: number) => {
      if (!wheel.on) return
      const k = 1 - Math.exp(-dt * 9)
      wheel.mid += (wheel.to - wheel.mid) * k
      wheel.at += (wheel.mid - wheel.at) * k
      if (Math.abs(wheel.to - wheel.at) < 0.4) {
        wheel.at = wheel.to
        wheel.on = false
      }
      window.scrollTo({ top: wheel.at, behavior: "instant" as ScrollBehavior })
    }
    window.addEventListener("wheel", onWheel, { passive: false })
    const taps = ["touchstart", "keydown", "mousedown"]
    taps.forEach((name) => window.addEventListener(name, letGo, { passive: true }))

    let y = window.scrollY
    let then = performance.now()
    let raf = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - then) / 1000, 0.05)
      then = now
      glide(dt)
      const before = y
      y += (window.scrollY - y) * (1 - Math.exp(-dt * 10))
      const speed = dt ? (y - before) / dt : 0
      const vh = window.innerHeight

      // the first screen drifts up and goes dark while Beacon-Tower slides over it
      if (y < vh * 1.3) hero?.style.setProperty("--gone", clamp(y / vh).toFixed(4))

      for (const slide of slides) {
        const off = 1 - easeOut(clamp((y + vh * 0.98 - slide.top) / (vh * 0.5)))
        if (off === slide.off) continue
        slide.off = off
        const far = off * (window.innerWidth < 700 ? 46 : 38)
        const move = { left: `${-far}vw 0`, right: `${far}vw 0`, up: `0 ${off * 90}px` }[slide.from ?? "up"]
        slide.el.style.translate = off < 0.001 ? "none" : (move ?? "none")
        slide.el.style.opacity = String(clamp((1 - off) * 1.6))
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
        typeName(dt)
        letters.forEach((el, i) => {
          const r = el.getBoundingClientRect()
          const d = Math.hypot(r.left + r.width / 2 - mouse.x, r.top + r.height / 2 - mouse.y)
          heavy[i] += (smooth(clamp(1 - d / 210)) - heavy[i]) * (1 - Math.exp(-dt * 8))
          el.style.setProperty("--near", heavy[i].toFixed(3))
        })
      }
    }
    raf = requestAnimationFrame(frame)

    /* 6. project pictures tilt towards the mouse */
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
      watcher.disconnect()
      window.removeEventListener("wheel", onWheel)
      taps.forEach((name) => window.removeEventListener(name, letGo))
      document.removeEventListener("pointermove", onMove)
      root.classList.remove("moving")
    }
  }, [])
  return null
}
