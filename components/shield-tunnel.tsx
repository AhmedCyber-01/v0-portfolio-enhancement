"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

const RINGS = 16
const GAP = 2.5 // distance between two rings
const END = -((RINGS - 1) * GAP + 1.5) // where the tunnel opens
const FLOOR = -2.3


/* The shield outline, as points around the middle. */
function shieldOutline() {
  const points: THREE.Vector2[] = []
  const curve = (a: number[], b: number[], c: number[], d: number[], steps: number) => {
    for (let i = 0; i < steps; i++) {
      const t = i / steps
      const u = 1 - t
      const at = (k: number) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]
      points.push(new THREE.Vector2(((at(0) - 12) / 10) * 3, (-(at(1) - 11.6) / 10) * 3))
    }
  }
  curve([12, 2], [14.5, 3.8], [17, 5], [19, 5], 22)
  curve([19, 5], [19.6, 5], [20, 5.4], [20, 6], 6)
  curve([20, 6], [20, 8], [20, 11], [20, 13], 10)
  curve([20, 13], [20, 18], [16.5, 20.5], [12, 22.1], 34)
  const left = points
    .slice(1)
    .reverse()
    .map((p) => new THREE.Vector2(-p.x, p.y))
  return [...points, new THREE.Vector2(0, -3.15), ...left]
}

/* One metal ring: a small bevelled profile swept around the outline. */
function ringGeometry(outline: THREE.Vector2[]) {
  // [scale, depth] going round the profile, and which face each edge belongs to
  const profile = [
    [1.0, -1.45],
    [1.0, -0.07],
    [1.022, 0],
    [1.36, 0],
    [1.42, -0.12],
    [1.42, -1.5],
  ]
  const faces = [0, 1, 2, 3, 3] // inside, bevel, front, outside
  const n = outline.length
  const position: number[] = []
  const normal: number[] = []
  const face: number[] = []
  const index: number[] = []

  const outward = outline.map((_, i) => {
    const a = outline[(i + n - 1) % n]
    const b = outline[(i + 1) % n]
    return new THREE.Vector2(-(b.y - a.y), b.x - a.x).normalize()
  })
  for (let e = 0; e < profile.length - 1; e++) {
    const [s0, z0] = profile[e]
    const [s1, z1] = profile[e + 1]
    const slope = new THREE.Vector2(z1 - z0, -(s1 - s0) * 3).normalize()
    const base = position.length / 3
    for (let i = 0; i < n; i++) {
      const p = outline[i]
      const o = outward[i]
      for (const [s, z] of [
        [s0, z0],
        [s1, z1],
      ]) {
        position.push(p.x * s, p.y * s, z)
        normal.push(-o.x * slope.x * -1, -o.y * slope.x * -1, -slope.y)
        face.push(faces[e])
      }
      const a = base + i * 2
      const b = base + ((i + 1) % n) * 2
      index.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3))
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3))
  g.setAttribute("face", new THREE.Float32BufferAttribute(face, 1))
  g.setIndex(index)
  return g
}

const vertexShader = /* glsl */ `
  attribute float face;
  uniform float uMirror;
  varying vec3 vP;
  varying vec3 vN;
  varying float vFace;
  void main() {
    vec4 p = instanceMatrix * vec4(position, 1.0);
    vP = p.xyz;
    vN = normal;
    vFace = face;
    if (uMirror > 0.5) p.y = 2.0 * float(${FLOOR.toFixed(1)}) - p.y;
    gl_Position = projectionMatrix * viewMatrix * p;
  }`

const fragmentShader = /* glsl */ `
  uniform float uMirror;
  uniform vec3 uEye;
  uniform vec3 uLamp;
  uniform float uLampOn;
  uniform float uPulse;
  uniform float uTime;
  varying vec3 vP;
  varying vec3 vN;
  varying float vFace;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    float h = vP.y - float(${FLOOR.toFixed(1)});
    if (h < 0.0) discard;

    vec3 eye = uEye;
    if (uMirror > 0.5) eye.y = 2.0 * float(${FLOOR.toFixed(1)}) - eye.y;
    vec3 V = normalize(vP - eye);
    vec3 N = normalize(vN);
    if (dot(N, V) > 0.0) N = -N;
    vec3 R = reflect(V, N);

    // brushed metal: long soft marks along the ring
    float around = atan(vP.x, vP.y) * 7.0;
    float mark = noise(vec2(around * 1.4, vP.z * 2.3)) * 0.8 + noise(vec2(around * 5.0, vP.z * 0.7)) * 0.2;

    // light coming from the far opening
    float away = vP.z - float(${END.toFixed(1)});
    float reach = 1.0 / (1.0 + pow(max(away, 0.0) / 34.0, 4.0));
    float I = 0.0;
    if (vFace < 0.5) I = pow(max(-R.z, 0.0), 1.6) * reach * mix(0.80, 1.0, mark) * smoothstep(4.0, -4.5, vP.z);
    else if (vFace < 1.5) I = 0.40 * mix(0.6, 1.0, reach);
    else if (vFace < 2.5) I = 0.05 + 0.03 * mark;
    else I = 0.05;

    // a wave of light that runs down the tunnel
    float wave = exp(-pow((vP.z - uPulse) / 1.3, 2.0));
    I += wave * (vFace < 1.5 ? 0.55 : 0.10);

    vec3 col = mix(vec3(0.0), vec3(0.50, 0.025, 0.012), smoothstep(0.0, 0.42, I));
    col = mix(col, vec3(1.0, 0.33, 0.23), smoothstep(0.34, 0.98, I));

    // the lamp that follows the mouse
    vec3 L = uLamp - vP;
    float d = length(L);
    L /= d;
    float lit = max(dot(N, L), 0.0) / (1.0 + d * d * 0.22);
    float shine = pow(max(dot(R, L), 0.0), 26.0) / (1.0 + d * d * 0.05);
    col += uLampOn * (vec3(1.0, 0.42, 0.30) * lit * (vFace > 1.5 ? 0.30 : 0.85) * (vFace > 2.5 ? 0.2 : 1.0) + vec3(1.0, 0.80, 0.72) * shine * (vFace > 2.5 ? 0.0 : 0.75)) * mix(0.7, 1.1, mark);

    if (uMirror > 0.5) col *= 0.62 * exp(-h * 0.30) * mix(0.7, 1.05, noise(vP.xz * vec2(5.0, 0.7)));
    gl_FragColor = vec4(col, 1.0);
  }`

/*
 * The shield tunnel behind my name. The camera never moves. A wave of light runs
 * through the rings every few seconds or on a click, and a lamp follows the mouse.
 */
export function ShieldTunnel() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = canvas.current
    const hero = cv?.parentElement
    if (!cv || !hero) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false })
    } catch {
      return // no WebGL: the still picture stays
    }
    renderer.setClearColor(0x000000, 1)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 120)
    const outline = shieldOutline()
    const ring = ringGeometry(outline)

    const shared = {
      uEye: { value: camera.position },
      uLamp: { value: new THREE.Vector3(0, 0, 3) },
      uLampOn: { value: 0 },
      uPulse: { value: 10 },
      uTime: { value: 0 },
    }
    const materials = [0, 1].map(
      (mirror) =>
        new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader,
          side: THREE.DoubleSide,
          uniforms: { ...shared, uMirror: { value: mirror } },
        }),
    )
    const m4 = new THREE.Matrix4()
    for (const material of materials) {
      const mesh = new THREE.InstancedMesh(ring, material, RINGS)
      for (let i = 0; i < RINGS; i++) mesh.setMatrixAt(i, m4.makeTranslation(0, 0, -i * GAP))
      mesh.frustumCulled = false
      scene.add(mesh)
    }

    // The far opening, and its reflection on the floor
    const plate = new THREE.ShapeGeometry(new THREE.Shape(outline))
    const plateMaterial = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uMirror: { value: 0 } },
      vertexShader: `varying vec3 vP; uniform float uMirror; void main(){ vP = (modelMatrix * vec4(position,1.)).xyz; vec3 p = vP; if(uMirror>.5) p.y = (${FLOOR.toFixed(1)}) - (p.y - (${FLOOR.toFixed(1)}))*3.; gl_Position = projectionMatrix * viewMatrix * vec4(p,1.); }`,
      fragmentShader: `varying vec3 vP; uniform float uMirror; void main(){ if(vP.y < ${FLOOR.toFixed(1)}) discard; vec3 c = vec3(1.,.35,.25); if(uMirror>.5) c *= .9*exp(-(vP.y - (${FLOOR.toFixed(1)}))*.42); gl_FragColor = vec4(c, 1.); }`,
    })
    const mirrorPlateMaterial = plateMaterial.clone()
    mirrorPlateMaterial.uniforms.uMirror.value = 1
    for (const material of [plateMaterial, mirrorPlateMaterial]) {
      const mesh = new THREE.Mesh(plate, material)
      mesh.position.z = END
      mesh.frustumCulled = false
      scene.add(mesh)
    }

    const resize = () => {
      const w = hero.clientWidth
      const h = hero.clientHeight
      const wide = w / h > 1.05 // the tunnel sits to the right of the name, or above it on a phone
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.fov = wide ? 34 : 46
      camera.position.set(wide ? -1.5 : 0.19, wide ? -0.91 : -1.16, wide ? 9.9 : 13.5)
      camera.lookAt(wide ? -2.93 : 0.07, wide ? 0.06 : -1.49, camera.position.z - 8.8)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    }

    const mouse = { x: 0.35, y: 0.1, tx: 0.35, ty: 0.1, on: 0 }
    const ray = new THREE.Vector3()
    let pulse = 10
    let nextPulse = 1.2
    let last = performance.now()
    let raf = 0

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now

      mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-dt * 6))
      mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-dt * 6))
      mouse.on += (1 - mouse.on) * (1 - Math.exp(-dt * 1.2))

      // put the lamp under the mouse, a little in front of the camera's focus
      ray.set(mouse.x, mouse.y, 0.5).unproject(camera).sub(camera.position).normalize()
      const reach = 7.6 / Math.max(0.2, -ray.z)
      shared.uLamp.value.copy(camera.position).addScaledVector(ray, reach)
      shared.uLampOn.value = mouse.on

      nextPulse -= dt
      if (nextPulse < 0) {
        pulse = END
        nextPulse = 5
      }
      pulse += dt * 17
      shared.uPulse.value = pulse
      shared.uTime.value = now / 1000

      renderer.render(scene, camera)
      cv.classList.add("on")
    }

    const onMove = (event: PointerEvent) => {
      mouse.tx = (event.clientX / window.innerWidth) * 2 - 1
      mouse.ty = 1 - (event.clientY / window.innerHeight) * 2
    }
    const onClick = () => {
      pulse = END
      nextPulse = 5
    }

    resize()
    const watcher = new ResizeObserver(resize)
    watcher.observe(hero)
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    })
    seen.observe(hero)
    window.addEventListener("pointermove", onMove)
    hero.addEventListener("click", onClick)

    return () => {
      cancelAnimationFrame(raf)
      watcher.disconnect()
      seen.disconnect()
      window.removeEventListener("pointermove", onMove)
      hero.removeEventListener("click", onClick)
      ring.dispose()
      plate.dispose()
      ;[...materials, plateMaterial, mirrorPlateMaterial].forEach((m) => m.dispose())
      renderer.dispose()
    }
  }, [])

  return <canvas ref={canvas} aria-hidden className="tunnel" />
}
