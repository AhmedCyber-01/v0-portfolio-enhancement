import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { type Materials, PALE, RED, add, canvasTexture, chase, clamp, lerp } from "./kit"

export type Stage = "receiving" | "processing" | "sending" | null

export const WIDTH = 0.98
export const DEPTH = 1.02
const TITLE = "My lab server"
// from the bottom up: a sign, a row of drives, a sign, and so on
const SIGNS = [
  { text: "Sending", stage: "sending", lamp: "#33e070" },
  { text: "Processing", stage: "processing", lamp: "#ffc42e" },
  { text: "Receiving", stage: "receiving", lamp: "#ff3322" },
  { text: TITLE, stage: "title", lamp: RED },
]
const CHIPS = [
  [-0.25, -0.2, 0.2, 0.16],
  [0.05, -0.2, 0.2, 0.16],
  [-0.25, 0.12, 0.12, 0.2],
  [-0.08, 0.12, 0.05, 0.26],
  [0, 0.12, 0.05, 0.26],
  [0.08, 0.12, 0.05, 0.26],
  [0.3, 0.1, 0.14, 0.14],
  [0.32, -0.22, 0.12, 0.2],
]

type Unit = { group: THREE.Group; y: number; i: number }
type Led = {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>
  across: number
  unit: number
  beat: number
  speed: number
}
type Drive = { group: THREE.Group; unit: Unit; i: number; z: number; out: number }

export type ServerFrame = {
  dt: number
  time: number
  age: number
  still: boolean
  stage: Stage
  busy: boolean // it has the signal
  sinceStage: number
  shown: number // 0 while the camera is still at the laptop
  color: THREE.Color
  waveAt: number
  mouse: THREE.Vector3 | null
}

export function createServer(mat: Materials, font: string) {
  const group = new THREE.Group()
  const units: Unit[] = []
  const leds: Led[] = []
  const drives: Drive[] = []
  const signs: {
    text: string
    stage: string
    lamp: THREE.Color
    pen: CanvasRenderingContext2D
    texture: THREE.Texture
    material: THREE.MeshBasicMaterial
    on: number
    drawn: number
  }[] = []

  const box = (parent: THREE.Object3D, size: number[], at: number[], material: THREE.Material, round = 0) => {
    const [w, h, d] = size
    const shape = round ? new RoundedBoxGeometry(w, h, d, 3, round) : new THREE.BoxGeometry(w, h, d)
    return add(parent, shape, material, at[0], at[1], at[2])
  }
  const ledShape = new THREE.BoxGeometry(1, 1, 0.006)
  const led = (parent: THREE.Object3D, unit: Unit, x: number, y: number, z: number, w: number, h: number) => {
    const mesh = add(parent, ledShape, new THREE.MeshBasicMaterial({ color: RED }), x, y, z)
    mesh.scale.set(w, h, 1)
    leds.push({
      mesh,
      across: x + parent.position.x,
      unit: unit.i,
      beat: Math.random() * 9,
      speed: 2 + Math.random() * 5,
    })
  }

  let height = 0.03
  for (let i = 0; i < 7; i++) {
    const hasDrives = i % 2 === 1
    const h = hasDrives ? 0.2 : 0.165
    const unit: Unit = { group: new THREE.Group(), y: height + h / 2, i }
    const g = unit.group
    group.add(g)
    units.push(unit)
    height += h + 0.004

    box(g, [WIDTH, h - 0.006, DEPTH], [0, 0, 0], mat.body, 0.01)
    box(g, [WIDTH - 0.05, h - 0.03, 0.006], [0, 0, DEPTH / 2], mat.hole)
    for (const side of [-1, 1]) {
      box(g, [0.03, h - 0.012, 0.05], [side * (WIDTH / 2 + 0.002), 0, DEPTH / 2 - 0.005], mat.body, 0.006)
      for (let v = 0; v < 9; v++) box(g, [0.004, h * 0.5, 0.02], [(side * WIDTH) / 2, 0, -0.3 + v * 0.055], mat.hole)
    }

    // the circuit board you see when the stack opens
    box(g, [WIDTH - 0.1, 0.004, DEPTH - 0.12], [0, h / 2 - 0.001, 0], mat.dark)
    for (const [x, z, w, d] of CHIPS) {
      box(g, [w + 0.02, 0.003, d + 0.02], [x, h / 2 + 0.0005, z], mat.hot)
      box(g, [w, 0.008, d], [x, h / 2 + 0.001, z], mat.hole)
    }

    if (hasDrives) {
      for (let d = 0; d < 10; d++) {
        const z = DEPTH / 2 + 0.004
        const drive = new THREE.Group()
        drive.position.set(-0.415 + d * 0.079, 0, z)
        g.add(drive)
        box(drive, [0.068, h - 0.042, 0.03], [0, 0, 0], mat.dark, 0.006)
        box(drive, [0.042, h * 0.42, 0.004], [0, 0.022, 0.016], mat.hole)
        box(drive, [0.066, h - 0.05, 0.3], [0, 0, -0.17], mat.hot)
        drives.push({ group: drive, unit, i: d, z, out: 0 })
        led(drive, unit, 0, -h / 2 + 0.042, 0.018, 0.03, 0.012)
      }
      for (let l = 0; l < 3; l++) led(g, unit, 0.418, 0.045 - l * 0.045, DEPTH / 2 + 0.006, 0.022, 0.022)
    } else {
      const { texture, pen } = canvasTexture(1024, 140)
      texture.anisotropy = 8
      const material = new THREE.MeshBasicMaterial({ map: texture })
      const w = WIDTH - 0.08
      add(g, new THREE.PlaneGeometry(w, (w * 140) / 1024), material, 0, 0, DEPTH / 2 + 0.005)
      const sign = SIGNS[signs.length]
      const lamp = new THREE.Color(sign.lamp).convertLinearToSRGB()
      signs.push({ ...sign, lamp, pen, texture, material, on: 0, drawn: -1 })
    }
    for (let l = 0; l < 3; l++) led(g, unit, -0.3 + l * 0.05, 0, -DEPTH / 2 - 0.004, 0.03, 0.012)
    box(g, [0.22, h - 0.06, 0.006], [0.25, 0, -DEPTH / 2], mat.hole)
  }
  const top = new THREE.Group()
  group.add(top)
  box(top, [WIDTH, 0.022, DEPTH], [0, 0, 0], mat.body, 0.008)

  const light = new THREE.PointLight("#ff4a30", 0, 18, 1.6)
  light.position.set(0, 0.6, 0.9)
  group.add(light)

  const drawSign = (sign: (typeof signs)[number]) => {
    const x = sign.pen
    const mix = (t: number) =>
      `rgb(${[sign.lamp.r, sign.lamp.g, sign.lamp.b].map((c, i) => Math.floor(lerp(i ? 3 : 7, c * 255, t))).join()})`
    const isTitle = sign.text === TITLE
    const bright = sign.on > 0.45
    x.fillStyle = isTitle ? "#070303" : mix(sign.on)
    x.fillRect(0, 0, 1024, 140)
    x.font = `600 92px ${font}`
    if (isTitle) {
      x.globalAlpha = 0.25 + 0.75 * sign.on
      x.fillStyle = PALE
      x.fillText(sign.text, 34, 103)
      x.globalAlpha = 1
    } else {
      x.fillStyle = bright ? "#120302" : mix(0.42)
      x.fillText(sign.text, 132, 103)
      x.beginPath()
      x.arc(74, 70, 32, 0, 7)
      x.fillStyle = bright ? "#fff" : mix(0.3)
      x.fill()
    }
    sign.texture.needsUpdate = true
  }

  const off = new THREE.Color("#1d0704")
  const pale = new THREE.Color(PALE)
  const tint = new THREE.Color()
  let open = 0

  return {
    group,
    light,
    /* where the beam goes in or comes out: beside a row of drives, or the sign at the bottom */
    port: (going: "in" | "out", to: THREE.Vector3) =>
      units[going === "in" ? 4 : 0].group.localToWorld(to.set(0.4, 0, DEPTH / 2 + 0.02)),
    spread: () => 1 + open * 0.21,
    update({ dt, time, age, still, stage, busy, sinceStage, shown, color, waveAt, mouse }: ServerFrame) {
      const working = stage === "processing"

      // the stack opens a little while it works
      open += ((working ? 0.42 : 0) - open) * chase(5.5, dt)
      for (const unit of units) {
        unit.group.position.y = unit.y + open * unit.i * 0.04
        unit.group.rotation.y = open * Math.sin(unit.i * 1.9) * 0.05
      }
      top.position.y = height + 0.007 + open * units.length * 0.04

      // drives slide out under the mouse, and in waves while it works
      for (const drive of drives) {
        let out = open * (0.5 + 0.5 * Math.sin(drive.i * 1.7 + drive.unit.i)) * 0.13
        if (mouse && mouse.z > DEPTH * 0.35) {
          const far = Math.hypot(mouse.x - drive.group.position.x, (mouse.y - drive.unit.group.position.y) * 1.1)
          out = Math.max(out, 0.15 * Math.max(0, 1 - far / 0.17))
        }
        if (working)
          out = Math.max(out, 0.12 * Math.max(0, Math.sin(time * 6 - drive.i * 0.62 - drive.unit.i * 0.9)) ** 2)
        drive.out += (out - drive.out) * chase(11, dt)
        drive.group.position.z = drive.z + drive.out
      }

      for (const l of leds) {
        const wave = (time - waveAt) * 2.2 - (l.unit * 0.12 + Math.abs(l.across) * 0.3)
        const flash = wave > 0 && wave < 0.7 ? 1 - wave / 0.7 : 0
        const lit = Math.sin(time * l.speed + l.beat) + Math.sin(time * l.speed * 0.63 + l.beat * 2) > -0.5
        const on = age > 1.2 + l.unit * 0.12 ? (still || lit ? 1 : 0.22) : 0
        const run = working ? 0.35 + 0.65 * Math.max(0, Math.sin(time * 9 - l.unit * 1.1 - l.across * 5)) : 1
        tint
          .copy(off)
          .lerp(color, on * run)
          .lerp(pale, flash * 0.7)
        l.mesh.material.color.copy(tint).multiplyScalar(shown)
      }

      for (const sign of signs) {
        let on = sign.stage === stage || (sign.text === TITLE && busy) ? 1 : 0
        if (on && sign.stage === "processing") on = 0.8 + 0.2 * Math.sin(time * 9)
        if (on && sign.stage === "receiving") on = sinceStage % 0.36 < 0.24 || sinceStage > 0.8 ? 1 : 0.5
        sign.material.color.setScalar(shown)
        sign.on += (on - sign.on) * chase(12, dt)
        const step = Math.round(clamp(sign.on) * 40)
        if (step !== sign.drawn) {
          sign.drawn = step
          drawSign(sign)
        }
      }
    },
  }
}
