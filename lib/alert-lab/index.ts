import * as THREE from "three"
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js"
import { createAir } from "./air"
import { RED, add, chase, clamp, createMaterials, easeOut, glide, lerp, vec } from "./kit"
import * as Laptop from "./laptop"
import { ALERTS, ANSWER, REASON, alertAt, createScreen } from "./screen"
import * as Server from "./server"
import { createSignal } from "./signal"

/*
 * The laptop and the server on my landing page.
 *
 * Picking an alert goes through these phases:
 *   idle -> out -> receiving -> processing -> sending -> back -> answer -> idle
 * "cancel" is what happens if you go back before the server has the signal.
 */
type Phase = "idle" | "out" | "receiving" | "processing" | "sending" | "back" | "answer" | "cancel"
const SECONDS: Partial<Record<Phase, number>> = { out: 3.45, receiving: 1.5, processing: 2.3, sending: 1.25, back: 3 }
const COLOR: Partial<Record<Phase, string>> = {
  receiving: "#ff2a18",
  processing: "#ffb81f",
  sending: "#2fe070",
  back: "#2fe070",
}

const FLOOR = -17 // the server stands far below and behind the laptop
const SIZE = 6.8
const SERVER = vec(1.95, FLOOR, -44)
const SHARPNESS = [2, 1.5, 1.15, 0.9] // it steps down this list if the device can't keep up

type Parts = {
  stage: HTMLElement // takes the mouse, touch and keyboard
  canvas: HTMLCanvasElement
  glow: HTMLCanvasElement // a blurred copy on top
  mirror: HTMLCanvasElement // the reflection in the floor
  back: HTMLButtonElement
  say: (text: string) => void // for screen readers
}

/* Starts everything and returns a function that stops it. Throws if there is no WebGL. */
export function startAlertLab({ stage, canvas, glow, mirror, back, say }: Parts) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const font = getComputedStyle(document.body).fontFamily
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const glowPen = glow.getContext("2d")!
  const mirrorPen = mirror.getContext("2d")!

  /* scene */
  RectAreaLightUniformsLib.init()
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog("#54160c", 9.4, 100)
  const camera = new THREE.PerspectiveCamera(28, 16 / 9, 0.1, 160)
  const things = new THREE.Group()
  scene.add(things)

  const panel = (at: THREE.Vector3, to: THREE.Vector3, size: number, strength: number, color: string) => {
    const light = new THREE.RectAreaLight(color, strength, size, size)
    light.position.copy(at)
    light.lookAt(to)
    scene.add(light)
    return light
  }
  panel(vec(-0.95, 0.85, 1.05), vec(-0.1, 0.03, 0.3), 0.6, 5.5, "#ff4a34")
  panel(vec(1.7, 0.5, -0.5), vec(0.4, 0.1, 0), 0.5, 5, "#ff3c28")
  panel(vec(-0.3, 1.7, -1.6), vec(0, 0.5, 0), 1, 1.6, "#ff4e34")
  const serverPanels = [
    { from: vec(-2.8, 3, 2.2), aim: 0.5, size: 1.7, strength: 8 },
    { from: vec(2.6, 2.2, 0.6), aim: 0.6, size: 1.1, strength: 13 },
    { from: vec(0, 3.2, -2.6), aim: 0.6, size: 1.8, strength: 13 },
  ].map(({ from, aim, size, strength }) => ({
    strength,
    light: panel(
      from.multiplyScalar(SIZE).add(SERVER),
      vec(0, aim * SIZE, 0).add(SERVER),
      size * SIZE,
      strength,
      "#ff4e34",
    ),
  }))
  const torch = new THREE.PointLight("#ff6a4e", 0, 4, 1.6) // follows the mouse
  scene.add(torch)

  const materials = createMaterials()
  const screen = createScreen(font)
  const laptop = Laptop.createLaptop(materials, screen.texture, font)
  things.add(laptop.group)
  const server = Server.createServer(materials, font)
  const serverStand = new THREE.Group()
  serverStand.position.copy(SERVER)
  serverStand.scale.setScalar(SIZE)
  serverStand.add(server.group)
  things.add(serverStand)
  const signal = createSignal(things, scene)
  const air = createAir(scene, SERVER)

  /* what you can point at, as plain invisible boxes */
  const unseen = new THREE.MeshBasicMaterial({ visible: false })
  const laptopArea = add(
    laptop.group,
    new THREE.BoxGeometry(Laptop.WIDTH, 0.74, Laptop.DEPTH + 0.16),
    unseen,
    0,
    0.37,
    -0.08,
  )
  const serverArea = add(serverStand, new THREE.BoxGeometry(Server.WIDTH, 1.32, Server.DEPTH), unseen, 0, 0.66, 0)

  /* where things are now */
  let phase: Phase = "idle"
  let since = 0 // seconds in this phase
  let time = 0
  let picked = 1
  const seen = new Set<number>()
  let redraw = true
  let atServer = false // where the camera is going
  let travel = 0 // how far it has got
  let shake = 0
  let laptopFlash = 0
  let waveAt = -9
  let power = 0
  const light = new THREE.Color(RED)
  const target = new THREE.Color()
  const serverLight = new THREE.Color()

  /* how the laptop and the server turn towards the mouse, or spin when dragged */
  type Pose = {
    name: "laptop" | "server"
    body: THREE.Group
    yaw: number
    pitch: number
    spin: number
    speed: number
    rest: number
    lift: number
  }
  const pose = (name: Pose["name"], body: THREE.Group, yaw: number): Pose => ({
    name,
    body,
    yaw,
    pitch: 0,
    spin: 0,
    speed: 0,
    rest: 9,
    lift: 0,
  })
  const laptopPose = pose("laptop", laptop.group, -0.46)
  const serverPose = pose("server", serverStand, 0)

  type Hit = { name: Pose["name"]; point: THREE.Vector3; onScreen: boolean; row: number }
  let mouse: { x: number; y: number; at: number } | null = null
  let hover: Hit | null = null
  let screenHover = false
  let drag: { pose: Pose; x: number; row: number; moved: number } | null = null

  /* phases */
  const enter = (next: Phase) => {
    phase = next
    since = 0
    redraw = true
  }
  const showAnswer = () => {
    seen.add(picked)
    enter("answer")
    say(`${ALERTS[picked]}: ${ANSWER} ${REASON}`)
  }
  const lookAt = (where: "server" | "laptop") => {
    atServer = where === "server"
    back.hidden = !atServer
  }
  const investigate = (row = -1) => {
    if (phase === "answer") return enter("idle")
    if (phase !== "idle") return
    if (row >= 0) picked = row
    if (still) return showAnswer()
    laptop.type(" ahmed")
    lookAt("server")
    enter("out")
  }
  const goBack = () => {
    if (phase === "answer") return enter("idle")
    if (!atServer) return
    const cancelled = phase === "out"
    lookAt("laptop")
    enter(cancelled ? "cancel" : "back")
  }
  const advance = (dt: number) => {
    since += dt
    if (phase === "cancel" && travel <= 0) return enter("idle")
    if (since <= (SECONDS[phase] ?? Infinity)) return
    if (phase === "out") {
      shake = 1
      waveAt = time
      enter("receiving")
    } else if (phase === "receiving") enter("processing")
    else if (phase === "processing") {
      waveAt = time
      enter("sending")
    } else if (phase === "sending") {
      lookAt("laptop")
      enter("back")
    } else if (phase === "back") {
      laptopFlash = 1
      showAnswer()
    }
  }

  /* camera: one long curve from the laptop down to the server */
  const curve = (...points: THREE.Vector3[]) => new THREE.CatmullRomCurve3(points)
  const eyePath = curve(
    vec(0, 1.12, 2.42),
    vec(0.3, 1.3, 1.1),
    vec(0.75, 1, -1.6),
    vec(1.1, -0.9, -7),
    vec(1.6, -6.2, -14.5),
    vec(2.2, 0.34 * SIZE, 2.95 * SIZE).add(SERVER),
  )
  const aimPath = curve(
    vec(0.03, 0.262, 0.06),
    vec(0.45, 0.15, -1.6),
    vec(0.5, -1.2, -9),
    vec(1, -5.6, -24),
    vec(1.6, -10.4, -38),
    vec(-0.25, 0.72 * SIZE, 0).add(SERVER),
  )
  const eye = vec()
  const aim = vec()
  const sway = { x: 0, y: 0 }
  const moveCamera = (t: number) => {
    const tall = window.innerWidth < window.innerHeight
    eyePath.getPoint(t, eye)
    aimPath.getPoint(t, aim)
    eye.x += sway.x * lerp(0.34, 0.5, t)
    eye.y += sway.y * lerp(-0.16, -0.28, t)
    camera.position.copy(eye)
    camera.lookAt(aim)
    camera.rotateZ(Math.sin(t * Math.PI) * -0.05)
    camera.fov = (lerp(28.5, 38, t) + 3 * Math.sin(t * Math.PI) ** 2) * (tall ? 1.04 + t * 0.2 : 1)
    // keep everything to the right, away from my name
    camera.setViewOffset(1600, 900, -376, tall ? t * 40 - 6 : -50 * (1 - t), 1600, 900)
    camera.updateMatrixWorld()
  }

  /* mouse, touch and keyboard */
  const ray = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const point = (x: number, y: number): Hit | null => {
    const r = canvas.getBoundingClientRect()
    pointer.set(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2)
    ray.setFromCamera(pointer, camera)
    const [hit] = ray.intersectObjects([laptopArea, serverArea])
    if (!hit) return null
    const onLaptop = hit.object === laptopArea
    const [face] = onLaptop ? ray.intersectObject(laptop.face) : []
    return {
      name: onLaptop ? "laptop" : "server",
      point: hit.point,
      onScreen: !!face,
      row: face?.uv ? alertAt(1 - face.uv.y) : -1,
    }
  }
  const moving = () => Math.abs(travel - Number(atServer)) > 0.02

  const listeners = new AbortController()
  const { signal: until } = listeners
  window.addEventListener(
    "pointermove",
    (e) => {
      mouse = { x: e.clientX, y: e.clientY, at: time }
      if (!drag) return
      const by = e.clientX - drag.x
      drag.x = e.clientX
      drag.moved += Math.abs(by)
      if (drag.moved < 6) return
      drag.pose.spin += by * 0.009
      drag.pose.speed = drag.pose.speed * 0.6 + by * 0.216
      drag.pose.rest = 0
    },
    { signal: until },
  )
  stage.addEventListener(
    "pointerdown",
    (e) => {
      mouse = { x: e.clientX, y: e.clientY, at: time }
      const hit = point(e.clientX, e.clientY)
      if (!hit || moving()) return
      drag = { pose: hit.name === "laptop" ? laptopPose : serverPose, x: e.clientX, row: hit.row, moved: 0 }
      drag.pose.speed = 0
      stage.setPointerCapture(e.pointerId)
    },
    { signal: until },
  )
  stage.addEventListener(
    "pointerup",
    () => {
      if (drag && drag.moved < 6) {
        if (atServer) waveAt = time
        else investigate(drag.row)
      }
      drag = null
    },
    { signal: until },
  )
  stage.addEventListener("pointercancel", () => (drag = null), { signal: until })
  stage.addEventListener(
    "keydown",
    (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
      const turn = { ArrowLeft: -5, ArrowRight: 5 }[e.key]
      if (e.key === "Enter" || e.key === " ") investigate()
      else if (turn) {
        const body = atServer ? serverPose : laptopPose
        body.speed += turn
        body.rest = 0
      } else if (step && phase === "idle") {
        picked = (picked + step + ALERTS.length) % ALERTS.length
        redraw = true
        say(ALERTS[picked])
      } else return
      e.preventDefault()
    },
    { signal: until },
  )
  window.addEventListener("keydown", (e) => e.key === "Escape" && goBack(), { signal: until })
  back.addEventListener(
    "click",
    () => {
      goBack()
      stage.focus({ preventScroll: true })
    },
    { signal: until },
  )

  /* one step in time */
  const spot = vec()
  const turnBody = (p: Pose, dt: number, age: number, t: number) => {
    const isLaptop = p.name === "laptop"
    const pull = chase(7, dt)
    let yaw: number
    let pitch = 0
    if (mouse && (time - mouse.at < 6 || drag)) {
      const r = canvas.getBoundingClientRect()
      spot.copy(p.body.position)
      spot.y += isLaptop ? 0.35 : 4.4
      spot.project(camera)
      const x = (mouse.x - r.left) / r.width - (spot.x + 1) / 2
      const y = (mouse.y - r.top) / r.height - (1 - spot.y) / 2
      yaw = isLaptop
        ? clamp(-0.3 + x * 0.62, -0.62, -0.04)
        : clamp(x * lerp(1.1, 2.5, t), lerp(-0.5, -0.95, t), lerp(0.12, 0.8, t))
      pitch = clamp(y * (isLaptop ? 0.16 : 0.6), -0.09, isLaptop ? 0.09 : 0.24)
    } else if (isLaptop) yaw = -0.42 + (still ? 0 : Math.sin(time * 0.6) * 0.07)
    else yaw = still ? -0.38 : Math.sin(time * 0.55) * lerp(0.16, 0.45, t) - 0.2
    // hold the screen steady while someone is choosing an alert
    if (!isLaptop || !hover?.onScreen) {
      p.yaw += (yaw - p.yaw) * pull * 0.8
      p.pitch += (pitch - p.pitch) * pull * 0.8
    }

    const dragging = drag?.pose === p && drag.moved >= 6
    if (dragging) p.speed *= Math.exp(-dt * 3)
    else {
      p.spin += p.speed * dt
      p.speed *= Math.exp(-dt * 1.6)
      p.rest += dt
      if (p.rest > 0.9) {
        const front = Math.round(p.spin / (Math.PI * 2)) * Math.PI * 2
        p.spin += (front - p.spin) * chase(2.8 * Math.min(1, p.rest - 0.9), dt)
      }
    }
    p.lift += ((dragging ? 0.05 : 0) - p.lift) * pull
    const hidden = isLaptop ? 1 - easeOut(age / 1.1) : 0 // the laptop turns in when the page opens
    p.body.rotation.set(p.pitch, p.yaw + p.spin - hidden * 0.9, 0)
    p.body.position.y =
      (isLaptop ? 0 : FLOOR + 0.03) + p.lift + Math.abs(p.pitch) * (isLaptop ? 0.36 : 3.7) + hidden * 0.35
  }

  const nearMouse = vec()
  const step = (dt: number) => {
    time += dt
    const age = still ? 99 : time
    advance(dt)
    const goal = Number(atServer)
    const pace = dt / (atServer ? 3.7 : 3)
    travel = still ? 0 : clamp(travel + clamp(goal - travel, -pace, pace))
    const t = glide(travel)
    const answered = phase === "answer"
    const busy = ["receiving", "processing", "sending", "back"].includes(phase)

    sway.x += ((mouse ? clamp((mouse.x / window.innerWidth) * 2 - 1, -1, 1) : 0) - sway.x) * chase(7, dt) * 0.5
    sway.y += ((mouse ? clamp((mouse.y / window.innerHeight) * 2 - 1, -1, 1) : 0) - sway.y) * chase(7, dt) * 0.5
    moveCamera(t)

    // what the mouse is over
    if (!mouse || moving()) hover = null
    else if (!drag) hover = point(mouse.x, mouse.y)
    stage.style.cursor = drag ? "grabbing" : hover ? "pointer" : "default"
    const overScreen = !!hover?.onScreen && !atServer
    if (overScreen !== screenHover) {
      screenHover = overScreen
      redraw = true
    }
    if (phase === "idle" && hover && hover.row >= 0 && hover.row !== picked) {
      picked = hover.row
      redraw = true
    }

    turnBody(laptopPose, dt, age, t)
    turnBody(serverPose, dt, age, t)
    things.updateMatrixWorld(true)

    // laptop
    const lid = clamp((age - 0.45) / 1.2) - 1
    laptop.open(1 + 2.2 * lid ** 3 + 1.2 * lid ** 2)
    const onKeys = hover?.name === "laptop" && !hover.onScreen
    laptop.keys(
      dt,
      still ? -1 : (time - 1.5) * 1.5,
      onKeys ? laptop.group.worldToLocal(nearMouse.copy(hover!.point)) : null,
    )
    laptopFlash *= Math.exp(-dt * 4)
    laptop.light.color.set(answered ? "#ff8a5c" : RED)
    laptop.light.intensity = (0.1 + laptopFlash * 0.5) * clamp((age - 1.25) * 3)
    if (redraw || (time < 3.4 && !still) || (answered && since < 3)) {
      if (answered) screen.answer(still ? 9 : since, picked, screenHover)
      else screen.list(age, picked, seen)
      redraw = false
    }

    // server
    const shown = glide(clamp((t - 0.05) / 0.4))
    light.lerp(target.set(COLOR[phase] ?? RED), chase(9, dt))
    power += ((busy ? 1 : 0.42) - power) * chase(6, dt)
    shake *= Math.exp(-dt * 5)
    server.group.position.x = Math.sin(time * 70) * shake * 0.02
    server.group.rotation.z = Math.sin(time * 55) * shake * 0.012
    server.update({
      dt,
      time,
      age,
      still,
      stage:
        phase === "receiving" || phase === "processing"
          ? phase
          : phase === "sending" || phase === "back"
            ? "sending"
            : null,
      busy,
      sinceStage: since,
      shown,
      color: light,
      waveAt,
      mouse: hover?.name === "server" && atServer ? server.group.worldToLocal(nearMouse.copy(hover.point)) : null,
    })
    serverArea.scale.y = server.spread()
    serverArea.position.y = 0.66 * server.spread()
    server.light.color.copy(light)
    server.light.intensity = (0.1 + power * 0.75 + shake * 2) * 33 * shown
    materials.hot.color.copy(light).multiplyScalar(shown)
    serverLight.set("#ff4e34").lerp(light, 0.75)
    for (const p of serverPanels) {
      p.light.color.copy(serverLight)
      p.light.intensity = p.strength * power * shown
    }
    scene.fog!.color.set("#54160c").lerp(target.copy(light).multiplyScalar(0.16), 0.6).multiplyScalar(shown)

    // the signal, the air and the floor
    signal.update({
      dt,
      phase,
      since,
      laptop: (to) => laptop.group.localToWorld(to.set(Laptop.WIDTH / 2, 0.035, -0.08)),
      server: (going, to) => {
        server.group.updateMatrixWorld(true)
        server.port(going, to)
      },
    })
    let bright = 0
    if (hover) {
      torch.position.copy(hover.point).addScaledVector(ray.ray.direction, atServer ? -2.8 : -0.4)
      torch.distance = atServer ? 14 : 4
      bright = atServer ? 28 : 0.35
    }
    torch.intensity += (bright - torch.intensity) * chase(7, dt)
    air.update(time, still, eye, serverLight, shown, power, t)
    air.floor(
      age,
      t,
      answered,
      serverLight,
      shown * (power * 0.8 + shake * 0.1),
      laptopPose.yaw + laptopPose.spin,
      laptopPose.lift,
    )
  }

  const draw = () => {
    const t = glide(travel)
    const showLaptop = t < 0.7
    const showServer = t > 0.05
    const beams = signal.parts.map((part) => part.visible)

    // first the reflection: the same things upside down, without the air and the floor
    const mirrorServer = t > 0.5
    air.group.visible = air.shadow.visible = air.laptopGlow.visible = air.serverGlow.visible = false
    laptop.group.visible = !mirrorServer
    serverStand.visible = mirrorServer
    signal.parts.forEach((part, i) => (part.visible = beams[i] && mirrorServer && part !== signal.spark))
    things.scale.y = -1
    things.position.y = mirrorServer ? 2 * FLOOR - 0.02 : -0.02
    renderer.render(scene, camera)
    mirrorPen.clearRect(0, 0, mirror.width, mirror.height)
    mirrorPen.drawImage(canvas, 0, 0, mirror.width, mirror.height)
    mirror.style.opacity = String(lerp(0.24, 0.42, t) * clamp(Math.abs(t - 0.5) * 4 - 1))

    // then the real picture
    things.scale.y = 1
    things.position.y = 0
    air.group.visible = true
    laptop.group.visible = air.shadow.visible = showLaptop
    serverStand.visible = air.serverGlow.visible = showServer
    air.laptopGlow.visible = t < 0.75
    signal.parts.forEach((part, i) => (part.visible = beams[i]))
    renderer.render(scene, camera)
    glowPen.clearRect(0, 0, glow.width, glow.height)
    glowPen.drawImage(canvas, 0, 0, glow.width, glow.height)
  }

  /* running it */
  let level = 0
  const resize = () => {
    renderer.setPixelRatio(Math.min(SHARPNESS[level], window.devicePixelRatio || 1))
    renderer.setSize(stage.clientWidth, stage.clientHeight, false)
  }
  const watcher = new ResizeObserver(resize)
  let raf = 0
  let last = 0
  let slow = 0
  let counted = 0
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const ms = now - last
    last = now
    if (window.scrollY >= window.innerHeight) return // scrolled away, so it waits
    step(clamp(ms / 1000, 0, 0.05))
    draw()
    if (time < 1.5 || ms > 250) return
    slow += ms
    if (++counted < 40) return
    if (slow / counted > 21 && level < SHARPNESS.length - 1) {
      level++
      resize()
    }
    slow = counted = 0
  }

  let stopped = false
  // the canvas can only write with my font once it has loaded
  Promise.all([600, 700].map((weight) => document.fonts.load(`${weight} 92px ${font}`)))
    .catch(() => {})
    .then(() => {
      if (stopped) return
      watcher.observe(stage)
      resize()
      last = performance.now()
      raf = requestAnimationFrame(frame)
    })

  return () => {
    stopped = true
    cancelAnimationFrame(raf)
    watcher.disconnect()
    listeners.abort()
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.geometry.dispose()
      o.material.map?.dispose()
      o.material.dispose()
    })
    renderer.dispose()
  }
}
