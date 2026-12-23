"use client"

import { useEffect, useRef, useState } from "react"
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

/*
 * The menu at the top. While the page is still it is only a row of short
 * dashes. Scrolling opens it to show the name of the current section. Pointing
 * at it, or tapping it, brings out all the names.
 */
export function Dock() {
  const nav = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [shown, setShown] = useState(false)
  const [open, setOpen] = useState(false)
  const [moving, setMoving] = useState(false)

  useEffect(() => {
    let rest: ReturnType<typeof setTimeout>
    const onScroll = () => {
      const line = window.scrollY + window.innerHeight * 0.5
      const tops = items.map(([id]) => {
        const el = document.getElementById(id)
        return el ? el.getBoundingClientRect().top + window.scrollY : 0
      })
      const end = document.documentElement.scrollHeight
      let now = 0
      tops.forEach((top, i) => {
        if (top <= line) now = i
      })
      const from = tops[now]
      const to = tops[now + 1] ?? end - window.innerHeight * 0.5
      nav.current?.style.setProperty("--read", String(Math.min(1, Math.max(0, (line - from) / (to - from)))))
      setActive(now)
      setShown(pastHome())
    }
    const onMove = () => {
      onScroll()
      setMoving(true)
      clearTimeout(rest)
      rest = setTimeout(() => setMoving(false), 700)
    }
    const away = (e: PointerEvent) => {
      if (!nav.current?.contains(e.target as Node)) setOpen(false)
    }
    onScroll()
    window.addEventListener("scroll", onMove, { passive: true })
    window.addEventListener("pointerdown", away)
    return () => {
      clearTimeout(rest)
      window.removeEventListener("scroll", onMove)
      window.removeEventListener("pointerdown", away)
    }
  }, [])

  return (
    <nav ref={nav} aria-label="Main" className={`dock ${shown ? "shown" : ""} ${open ? "all" : ""} ${moving ? "moving" : ""}`}>
      {items.map(([id, label], i) => (
        <a
          key={id}
          href={`#${id}`}
          aria-label={label}
          aria-current={active === i ? "true" : undefined}
          onClick={(e) => {
            const touch = window.matchMedia("(hover: none)").matches
            if (touch && !open) {
              e.preventDefault()
              setOpen(true)
            } else setOpen(false)
          }}
        >
          <span className="name">
            <span>{label}</span>
          </span>
          <i />
        </a>
      ))}
    </nav>
  )
}
