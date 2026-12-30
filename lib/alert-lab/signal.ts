import * as THREE from "three"
import { RED, add, chase, easeInOut, vec } from "./kit"

/* The signal: a thin beam that draws itself from the laptop to the server, and back. */

const STEPS = 190
const ROUTE = [
  [0, 0, 0], // replaced by the side of the laptop
  [0.98, 0.1, -0.55],
  [1.25, 0.16, -2.5],
  [0.1, -1.5, -7.5],
  [3.1, -4.4, -14],
  [1.5, -7.6, -21.5],
  [6.6, -10.6, -29],
  [0, 0, 0], // replaced by the server
]

// the beam gets thicker with distance, so it looks the same width all the way
const thickness = (u: number) => 1 + 4.4 * u
// more points close to the laptop, where you see it best
const spread = (u: number) => Math.min(1, u ** 1.8)

class SpreadCurve extends THREE.Curve<THREE.Vector3> {
  constructor(private route: THREE.CatmullRomCurve3) {
    super()
  }
  getPointAt(u: number, to?: THREE.Vector3) {
    return this.route.getPointAt(spread(u), to)
  }
  getTangentAt(u: number, to?: THREE.Vector3) {
    return this.route.getTangentAt(spread(u), to)
  }
}

function createBeam(parent: THREE.Object3D, color: string, direction: number) {
  const route = new THREE.CatmullRomCurve3(ROUTE.map(([x, y, z]) => vec(x, y, z)))
  const uniforms = {
    head: { value: 0 },
    direction: { value: direction },
    strength: { value: 0 },
    color: { value: new THREE.Color(color) },
  }
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: /* glsl */ `
      varying float u;
      void main() {
        u = uv.x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying float u;
      uniform float head, direction, strength;
      uniform vec3 color;
      void main() {
        float behind = (head - pow(u, 1.8)) * direction;
        if (behind < 0.0) discard;
        float tip = exp(-behind * 26.0);
        gl_FragColor = vec4(mix(color, vec3(1.0, 0.93, 0.88), tip * 0.9), strength * (0.34 + 0.66 * exp(-behind * 7.0)));
        #include <colorspace_fragment>
      }`,
  })
  const mesh = add(parent, new THREE.BufferGeometry(), material)
  mesh.frustumCulled = false
  mesh.visible = false

  const centre = vec()
  const redraw = () => {
    route.updateArcLengths()
    const tube = new THREE.TubeGeometry(new SpreadCurve(route), STEPS, 0.0036, 6)
    const at = tube.attributes.position
    for (let i = 0; i <= STEPS; i++) {
      route.getPointAt(spread(i / STEPS), centre)
      const wide = thickness(spread(i / STEPS))
      for (let j = i * 7; j < i * 7 + 7; j++) {
        at.setXYZ(
          j,
          centre.x + (at.getX(j) - centre.x) * wide,
          centre.y + (at.getY(j) - centre.y) * wide,
          centre.z + (at.getZ(j) - centre.z) * wide,
        )
      }
    }
    mesh.geometry.dispose()
    mesh.geometry = tube
  }
  return { route, uniforms, mesh, redraw }
}

export type SignalFrame = {
  dt: number
  phase: string
  since: number // seconds in this phase
  laptop: (to: THREE.Vector3) => void
  server: (going: "in" | "out", to: THREE.Vector3) => void
}

export function createSignal(parent: THREE.Object3D, scene: THREE.Scene) {
  const there = createBeam(parent, RED, 1)
  const back = createBeam(parent, "#35e274", -1)
  back.route.points[6].set(7.4, -13.2, -29)

  const spark = add(
    parent,
    new THREE.SphereGeometry(0.0125, 20, 12),
    new THREE.MeshBasicMaterial({ color: "#fff1ea", fog: false }),
  )
  spark.visible = false
  const light = new THREE.PointLight("#ff6a4e", 0, 6, 1.5)
  scene.add(light)

  return {
    parts: [there.mesh, back.mesh, spark],
    spark,
    update({ dt, phase, since, laptop, server }: SignalFrame) {
      spark.visible = false
      light.intensity = 0
      for (const beam of [there, back]) {
        const out = beam === there
        const active = out ? phase === "out" || phase === "receiving" : phase === "sending" || phase === "back"
        const { strength, head } = beam.uniforms
        strength.value += ((active ? 1 : 0) - strength.value) * chase(active ? 14 : 3.2, dt)
        beam.mesh.visible = strength.value > 0.01
        if (!beam.mesh.visible) continue

        laptop(beam.route.points[0])
        server(out ? "in" : "out", beam.route.points[7])
        beam.redraw()

        if (out) head.value = phase === "out" ? easeInOut((since - 0.2) / 3.25) : 1.001
        else if (phase === "sending") head.value = 1 - easeInOut((since - 0.5) / 0.75) * 0.07
        else head.value = phase === "back" ? 0.93 * (1 - easeInOut(since / 2.9)) : -0.001

        // the bright tip that leads the way
        const at = head.value
        if (!active || phase === "receiving" || at < 0.002 || at > 0.998) continue
        spark.visible = true
        beam.route.getPointAt(at, spark.position)
        spark.scale.setScalar(thickness(at) * 0.85)
        light.position.copy(spark.position)
        light.color.set(out ? "#ff6a4e" : "#45e880")
        light.distance = 2 + 16 * at
        light.intensity = 0.5 + 60 * at * at
      }
    },
  }
}
