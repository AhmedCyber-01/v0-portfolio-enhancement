"use client"

import { useEffect, useRef, useState } from "react"
import type React from "react"
import { pastHome } from "@/lib/past-home"

const items = [
  ["home", "Home"],
  ["projects", "Projects"],
  ["about", "About"],
  ["currently", "Currently"],
  ["experience", "Experience"],
  ["skills", "Skills"],
  ["certifications", "Certifications"],
  ["contact", "Contact"],
]

const ROW = 26 // height at rest
const TALL = 42 // height with names showing
const DASH = 21 // width of one dash with its gap
const LONG = 32 // the same for the current section

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (n: number) => Math.min(1, Math.max(0, n))

/* A value that glides to its target. It can change its mind halfway without a jump. */
class Glide {
  speed = 0
  constructor(
    public at: number,
    private pull = 13,
  ) {}
  /* returns true while it is still moving */
  step(target: number, dt: number) {
    const off = this.at - target
    const push = (this.speed + this.pull * off) * dt
    const fade = Math.exp(-this.pull * dt)
    this.speed = (this.speed - this.pull * push) * fade
    this.at = target + (off + push) * fade
    if (Math.abs(this.at - target) < 0.0006 && Math.abs(this.speed) < 0.006) {
      this.at = target
      this.speed = 0
      return false
    }
    return true
  }
}

/*
 * The menu at the top. While the page is still it is only a row of short
 * dashes. Scrolling opens it to show the name of the current section. Pointing
 * at it, or tapping it, brings out all the names. On a phone they become a list.
 * Every size and position comes from a few gliding values, so it all moves together.
 */
export function Dock() {
  const nav = useRef<HTMLElement>(null)
  const wake = useRef(() => {})
  const want = useRef({ active: 0, moving: false, all: false, read: 0 })
  const [active, setActive] = useState(0)
  const [shown, setShown] = useState(false)

  const setAll = (on: boolean) => {
    want.current.all = on
    wake.current()
  }

  useEffect(() => {
    const bar = nav.current
    if (!bar) return
    const links = [...bar.querySelectorAll("a")]
    const names = links.map((a) => a.querySelector("span")!)
    const dashes = links.map((a) => a.querySelector("i")!)
    const line = bar.querySelector<HTMLElement>(".line")!
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const goal = want.current

    const open = links.map(() => new Glide(0))
    const here = links.map((_, i) => new Glide(i ? 0 : 1, 11))
    const tall = new Glide(0)
    const list = new Glide(0, 24)
    const read = new Glide(0, 16)
    let wide: number[] = []
    let phone = false
    const measure = () => {
      wide = names.map((n) => n.offsetWidth + 18)
      phone = wide.reduce((a, b) => a + b, 28) > window.innerWidth - 24
      wake.current()
    }

    let raf = 0
    let then = 0
    const frame = (now: number) => {
      const dt = calm ? 10 : Math.min((now - then) / 1000, 0.04)
      then = now
      let busy = false
      const go = (g: Glide, to: number) => {
        if (g.step(to, dt)) busy = true
        return g.at
      }
      const l = go(list, goal.all && phone ? 1 : 0)
      const t = go(tall, goal.all || goal.moving ? 1 : 0)
      const r = go(read, goal.read)
      const o = open.map((g, i) => go(g, goal.all || (goal.moving && i === goal.active) ? 1 : 0))
      const h = here.map((g, i) => go(g, i === goal.active ? 1 : 0))

      const w = o.map((v, i) => mix(mix(DASH, LONG, h[i]), wide[i], v))
      const widest = Math.max(...wide)
      const high = mix(ROW, TALL, t)
      const across = mix(w.reduce((a, b) => a + b, 28), widest + 28, l)
      bar.style.width = `${across}px`
      bar.style.height = `${mix(high, links.length * TALL + 20, l)}px`
      bar.style.borderRadius = `${mix(high / 2, 24, l)}px`

      let x = 14
      let lineX = 0
      let lineY = 0
      let lineW = 0
      let total = 0
      links.forEach((a, i) => {
        const left = mix(x, (across - w[i]) / 2, l)
        const top = mix(0, 10 + i * TALL, l)
        x += w[i]
        a.style.width = `${w[i]}px`
        a.style.height = `${high}px`
        a.style.transform = `translate3d(${left}px,${top}px,0)`
        names[i].style.opacity = String(clamp((o[i] - 0.5) / 0.45))
        names[i].style.transform = `translate(-50%,-50%) scale(${mix(0.86, 1, o[i])})`
        dashes[i].style.opacity = String(clamp(1 - o[i] * 2.4) * clamp(1 - h[i] * 1.5))
        // the red line sits under whichever section is current, and slides between two of them
        const gap = mix(4, 9, o[i])
        lineX += h[i] * (left + gap)
        lineY += h[i] * (top + high / 2 + mix(0, 11, o[i]))
        lineW += h[i] * (w[i] - gap * 2)
        total += h[i]
      })
      line.style.transform = `translate3d(${lineX / total}px,${lineY / total - 1}px,0)`
      line.style.width = `${lineW / total}px`
      line.style.setProperty("--read", String(clamp(r)))
      raf = busy ? requestAnimationFrame(frame) : 0
    }
    wake.current = () => {
      if (raf || !wide.length) return
      then = performance.now() - 16
      raf = requestAnimationFrame(frame)
    }

    let rest: ReturnType<typeof setTimeout>
    const place = () => {
      const middle = window.scrollY + window.innerHeight * 0.5
      const tops = items.map(([id]) => {
        const el = document.getElementById(id)
        return el ? el.getBoundingClientRect().top + window.scrollY : 0
      })
      let now = 0
      tops.forEach((top, i) => {
        if (top <= middle) now = i
      })
      const to = tops[now + 1] ?? document.documentElement.scrollHeight - window.innerHeight * 0.5
      goal.read = clamp((middle - tops[now]) / (to - tops[now]))
      goal.active = now
      setActive(now)
      setShown(pastHome())
      wake.current()
    }
    const onScroll = () => {
      goal.moving = true
      place()
      clearTimeout(rest)
      rest = setTimeout(() => {
        goal.moving = false
        wake.current()
      }, 900)
    }
    const away = (e: PointerEvent) => {
      if (!bar.contains(e.target as Node)) setAll(false)
    }
    measure()
    place()
    document.fonts?.ready.then(measure)
    window.addEventListener("resize", measure)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("pointerdown", away)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(rest)
      wake.current = () => {}
      window.removeEventListener("resize", measure)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("pointerdown", away)
    }
  }, [])

  const onPick = (e: React.MouseEvent) => {
    const touch = window.matchMedia("(hover: none)").matches
    if (touch && !want.current.all) {
      e.preventDefault()
      setAll(true)
    } else if (touch) setAll(false)
  }

  return (
    <nav
      ref={nav}
      aria-label="Main"
      className={`dock ${shown ? "shown" : ""}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setAll(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setAll(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setAll(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setAll(false)}
    >
      {items.map(([id, label], i) => (
        <a key={id} href={`#${id}`} aria-label={label} aria-current={active === i ? "true" : undefined} onClick={onPick}>
          <span>{label}</span>
          <i />
        </a>
      ))}
      <b className="line" aria-hidden />
    </nav>
  )
}
