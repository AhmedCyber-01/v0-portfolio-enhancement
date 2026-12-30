import { PALE, RED, canvasTexture, clamp, easeOut } from "./kit"

export const ALERTS = ["Port scan", "SSH brute force", "DNS tunnel", "New admin logon"]
export const ANSWER = "It was me."
export const REASON = "I did it for practice."

const WIDTH = 1536
const HEIGHT = 960
const FIRST = 58 // top of the first alert
const STEP = 216 // from one alert to the next
const ROW = 196 // height of one alert

/* Which alert is under a point on the screen, counted from the top. -1 is none. */
export function alertAt(fromTop: number) {
  const row = Math.floor((fromTop * HEIGHT - FIRST + 10) / STEP)
  return row >= 0 && row < ALERTS.length ? row : -1
}

/* What the laptop shows: a short list of alerts, or the answer to one of them. */
export function createScreen(font: string) {
  const { texture, pen: x } = canvasTexture(WIDTH, HEIGHT)
  texture.anisotropy = 16

  const write = (text: string, left: number, top: number, weight: number, size: number, color: string) => {
    x.font = `${weight} ${size}px ${font}`
    x.fillStyle = color
    x.fillText(text, left, top)
  }
  const box = (left: number, top: number, w: number, h: number, r: number) => {
    x.beginPath()
    x.roundRect(left, top, w, h, r)
  }
  const tick = (left: number, top: number, r: number) => {
    x.fillStyle = "#3ddc74"
    x.beginPath()
    x.arc(left, top, r, 0, 7)
    x.fill()
    x.strokeStyle = "#04200e"
    x.lineWidth = r * 0.26
    x.lineCap = x.lineJoin = "round"
    x.beginPath()
    x.moveTo(left - r * 0.42, top + r * 0.04)
    x.lineTo(left - r * 0.1, top + r * 0.36)
    x.lineTo(left + r * 0.46, top - r * 0.32)
    x.stroke()
  }
  const clear = () => {
    x.globalAlpha = 1
    x.fillStyle = "#160302"
    x.fillRect(0, 0, WIDTH, HEIGHT)
  }

  return {
    texture,
    /* age is the seconds since the page opened, so the rows can slide in one by one */
    list(age: number, picked: number, seen: Set<number>) {
      clear()
      const on = clamp((age - 1.25) * 4)
      ALERTS.forEach((name, i) => {
        const shown = easeOut((age - 1.4 - i * 0.13) / 0.35)
        if (shown <= 0) return
        const top = FIRST + i * STEP
        const late = (1 - shown) * 120
        x.globalAlpha = shown * on
        x.fillStyle = i === picked ? RED : "#2c0906"
        box(58 + late, top, 1420, ROW, 34)
        x.fill()
        write(name, 118 + late, top + 128, 600, 88, i === picked ? "#1c0402" : "#ff7a62")
        if (seen.has(i)) tick(1384, top + ROW / 2, 40)
      })
      texture.needsUpdate = true
    },
    /* age is the seconds since the answer arrived */
    answer(age: number, picked: number, hover: boolean) {
      clear()
      const show = (from: number) => easeOut((age - from) / 0.4)
      x.globalAlpha = show(0.1)
      tick(140, 196, 44)
      write(ALERTS[picked], 212, 220, 500, 72, "#ff6a50")
      x.globalAlpha = 1
      write(ANSWER.slice(0, Math.max(0, Math.floor((age - 0.4) / 0.06))), 94, 452, 600, 230, PALE)
      x.globalAlpha = show(1.2)
      write(REASON, 104, 590, 500, 76, "#ffb3a2")
      x.globalAlpha = show(1.9)
      x.font = `600 72px ${font}`
      box(104, 708, x.measureText("All alerts").width + 136, 156, 78)
      x.lineWidth = 5
      x.strokeStyle = hover ? "#ff8068" : "#9c3a2a"
      x.stroke()
      write("All alerts", 172, 812, 600, 72, "#ffb3a2")
      texture.needsUpdate = true
    },
  }
}
