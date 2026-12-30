import * as THREE from "three"

/* Small helpers shared by the laptop, the server and the light between them. */
export const RED = "#ff5a3c"
export const PALE = "#ffe6df"

export const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const clamp = (n: number, from = 0, to = 1) => Math.min(to, Math.max(from, n))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
/* how far a value should move towards its target in this frame */
export const chase = (speed: number, dt: number) => 1 - Math.exp(-dt * speed)

export const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3
export const easeInOut = (t: number) => {
  const n = clamp(t)
  return n < 0.5 ? 2 * n * n : 1 - (2 - 2 * n) ** 2 / 2
}
export const glide = (t: number) => t * t * t * (t * (6 * t - 15) + 10)

export function canvasTexture(w: number, h: number, draw?: (x: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const pen = canvas.getContext("2d")!
  draw?.(pen)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return { texture, pen }
}

/* A round soft spot of light. Stops are [distance, strength]. */
export const softSpot = (stops: number[][]) =>
  canvasTexture(256, 256, (x) => {
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128)
    for (const [at, strength] of stops) g.addColorStop(at, `rgba(255,255,255,${strength})`)
    x.fillStyle = g
    x.fillRect(0, 0, 256, 256)
  }).texture

export function add<T extends THREE.Material>(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: T,
  x = 0,
  y = 0,
  z = 0,
) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

const metal = (color: string, roughness: number, metalness = 0.35) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness })

export const createMaterials = () => ({
  body: metal("#241613", 0.46),
  dark: metal("#1c100e", 0.5),
  hole: metal("#070303", 0.8, 0),
  hot: new THREE.MeshBasicMaterial({ color: RED }),
})
export type Materials = ReturnType<typeof createMaterials>
