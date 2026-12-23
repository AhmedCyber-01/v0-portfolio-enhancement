"use client"

import { useEffect, useRef, useState } from "react"
import { pastHome } from "@/lib/past-home"
import { SHIELD } from "@/lib/shield"

/* A small shield that takes you back up. Its outline fills in as you go down the page. */
export function ToTop() {
  const button = useRef<HTMLButtonElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const page = document.documentElement
      const read = window.scrollY / Math.max(1, page.scrollHeight - window.innerHeight)
      button.current?.style.setProperty("--page", String(Math.min(1, read)))
      setShown(pastHome())
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  return (
    <button
      ref={button}
      type="button"
      className={`to-top ${shown ? "shown" : ""}`}
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0 })}
    >
      <svg viewBox="-10 -11.5 20 23.500" aria-hidden>
        <path className="plate" d={SHIELD} />
        <path className="fill" d={SHIELD} pathLength={1} />
        <path className="arrow" d="M0 4.200V-3.200M-3 -.2L0 -3.200L3 -.2" />
      </svg>
    </button>
  )
}
