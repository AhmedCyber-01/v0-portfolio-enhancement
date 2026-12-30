"use client"

import { useEffect, useRef, useState } from "react"

const StillPicture = () => (
  <picture>
    <source media="(max-aspect-ratio: 1/1)" srcSet="/images/laptop-phone.webp" />
    <img src="/images/laptop.webp" alt="" />
  </picture>
)

/*
 * The laptop next to my name. Pick an alert and a beam of light takes it to my
 * lab server, which receives it, works on it and sends the answer back.
 */
export function AlertLab() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const glow = useRef<HTMLCanvasElement>(null)
  const mirror = useRef<HTMLCanvasElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const [news, setNews] = useState("")
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let gone = false
    let stop = () => {}
    import("@/lib/alert-lab")
      .then(({ startAlertLab }) => {
        if (gone) return
        stop = startAlertLab({
          stage: stage.current!,
          canvas: canvas.current!,
          glow: glow.current!,
          mirror: mirror.current!,
          back: back.current!,
          say: setNews,
        })
      })
      .catch(() => setFailed(true)) // no WebGL: show a picture instead
    return () => {
      gone = true
      stop()
    }
  }, [])

  if (failed) return <StillPicture />
  return (
    <>
      <noscript>
        <StillPicture />
      </noscript>
      <div
        ref={stage}
        className="stage"
        tabIndex={0}
        role="button"
        aria-label="A laptop showing four alerts. Up and down arrows pick one, Enter sends it to my lab server and shows the answer."
      >
        <canvas ref={mirror} className="mirror" width={640} height={360} />
        <canvas ref={canvas} />
        <canvas ref={glow} className="glow" width={480} height={270} />
      </div>
      <p role="status" className="sr-only">
        {news}
      </p>
      <button
        ref={back}
        type="button"
        className="to-laptop"
        aria-label="Back to the laptop"
        title="Back to the laptop"
        hidden
      >
        <svg viewBox="0 0 24 24" aria-hidden>
          <rect x="5" y="5" width="14" height="10" rx="1.6" />
          <path d="M2.5 18.5h19" />
        </svg>
      </button>
    </>
  )
}
