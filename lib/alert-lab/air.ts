import * as THREE from "three"
import { add, canvasTexture, clamp, easeOut, lerp, softSpot } from "./kit"

/* Light in the air and on the floor. It is what makes the server feel far away. */

const F = 3.54 // sizes here were drawn for a small server, this scales them to the big one

/* a loose cloud, always the same for the same number */
const mist = (seed: number) =>
  canvasTexture(512, 256, (x) => {
    let n = seed * 7919
    const random = () => (n = (n * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 46; i++) {
      const u = 0.5 + (random() + random() - 1) * 0.62
      const v = 0.5 + (random() + random() - 1) * 0.5
      const r = (26 + random() * 62) * (1 - Math.abs(u - 0.5))
      const g = x.createRadialGradient(u * 512, v * 256, 0, u * 512, v * 256, r)
      g.addColorStop(0, `rgba(255,255,255,${0.05 + random() * 0.09})`)
      g.addColorStop(1, "rgba(255,255,255,0)")
      x.fillStyle = g
      x.fillRect(0, 0, 512, 256)
    }
    // fade the edges out
    x.globalCompositeOperation = "destination-in"
    x.scale(1, 0.5)
    const edge = x.createRadialGradient(256, 256, 0, 256, 256, 256)
    edge.addColorStop(0, "#000")
    edge.addColorStop(0.55, "rgba(0,0,0,.7)")
    edge.addColorStop(1, "rgba(0,0,0,0)")
    x.fillStyle = edge
    x.fillRect(0, 0, 512, 512)
  }).texture

const rayTexture = () =>
  canvasTexture(256, 64, (x) => {
    const image = x.createImageData(256, 64)
    for (let j = 0; j < 64; j++)
      for (let i = 0; i < 256; i++) {
        const u = i / 256
        const v = Math.abs((j / 64) * 2 - 1)
        const strength = (1 - u) ** 1.5 * Math.max(0, 1 - v / (0.12 + 0.88 * u)) ** 1.4 * Math.min(1, u * 14)
        image.data.set([255, 255, 255, strength * 200], (j * 256 + i) * 4)
      }
    x.putImageData(image, 0, 0)
  }).texture

export function createAir(scene: THREE.Scene, server: THREE.Vector3) {
  const { x, y, z } = server
  const group = new THREE.Group()
  scene.add(group)

  type Haze = {
    mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>
    x: number
    y: number
    strength: number
    drift: number
  }
  const haze: Haze[] = []
  const cloud = (map: THREE.Texture, [px, py, pz, w, h, strength, drift]: number[]) => {
    const material = new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    })
    const mesh = add(group, new THREE.PlaneGeometry(w, h), material, px, py, pz) as Haze["mesh"]
    haze.push({ mesh, x: px, y: py, strength, drift })
    return mesh
  }

  const halo = softSpot([
    [0, 0.75],
    [0.2, 0.5],
    [0.45, 0.2],
    [0.72, 0.05],
    [1, 0],
  ])
  cloud(halo, [x + 0.3, y + 2 * F, z - 2.4 * F, 7.4 * F, 6.2 * F, 0.62, 0])
  ;[
    [x - 0.7, y + 1.1 * F, z + 2.4 * F, 6.4 * F, 3 * F, 0.9, 0.16],
    [x + 1.7, y + 2.3 * F, z + 4.2 * F, 5.2 * F, 2.5 * F, 0.6, -0.2],
    [2, -11, -22, 12, 5.5, 0.4, 0.12],
    [-1, -6.6, -13, 8, 3.6, 0.4, -0.1],
    [0.6, -9.5, -26, 11, 4.4, 0.3, 0.08],
  ].forEach((spec, i) => cloud(mist(i + 3), spec))

  const rayMap = rayTexture()
  const rays = [-2.62, -2.3, -1.98].map((angle, i) => {
    const long = [6.4, 7.2, 6.2][i] * F
    const mesh = cloud(rayMap, [x + 1.9 * F, y + 4.5 * F, z + 1.7 * F + i, long, (1.5 + i * 0.35) * F, 0.55, 0])
    mesh.geometry.translate(long / 2, 0, 0)
    mesh.rotation.z = angle
    return { mesh, angle }
  })

  // pools of light on the floor, and the shadow under the laptop
  const pool = softSpot([
    [0, 0.85],
    [0.35, 0.36],
    [0.7, 0.08],
    [1, 0],
  ])
  const onFloor = (map: THREE.Texture, [px, py, pz, w, h]: number[]) => {
    const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
    const mesh = add(scene, new THREE.PlaneGeometry(w, h), material, px, py, pz)
    mesh.rotation.x = -Math.PI / 2
    return mesh
  }
  const laptopGlow = onFloor(pool, [-0.3, -0.03, 0.52, 1.75, 1.7])
  const serverGlow = onFloor(pool, [x, y - 0.1, z + 1.8, 6.7 * F, 5.9 * F])
  const shade = canvasTexture(128, 128, (pen) => {
    const g = pen.createRadialGradient(64, 64, 26, 64, 64, 62)
    g.addColorStop(0, "rgba(0,0,0,.95)")
    g.addColorStop(1, "rgba(0,0,0,0)")
    pen.fillStyle = g
    pen.fillRect(0, 0, 128, 128)
  }).texture
  const shadow = onFloor(shade, [0, -0.02, 0, 1.42, 1.02])
  shadow.renderOrder = 1

  return {
    group,
    laptopGlow,
    serverGlow,
    shadow,
    /* travel is 0 at the laptop and 1 at the server */
    update(
      time: number,
      still: boolean,
      camera: THREE.Vector3,
      color: THREE.Color,
      shown: number,
      power: number,
      travel: number,
    ) {
      for (const h of haze) {
        const { position } = h.mesh
        position.x = h.x + (still ? 0 : Math.sin(time * 0.22 + h.y * 3) * h.drift * 5)
        const near = clamp((camera.distanceTo(position) - 1.2) / 6) // no cloud right in front of the camera
        h.mesh.material.opacity = h.strength * shown * (0.35 + 0.65 * power) * near * lerp(1, 0.6, travel)
        h.mesh.material.color.copy(color)
      }
      rays.forEach((ray, i) => {
        ray.mesh.rotation.z = ray.angle + (still ? 0 : Math.sin(time * 0.3 + i * 2) * 0.035)
        ray.mesh.material.opacity *= 0.8 + (still ? 0 : Math.sin(time * 0.7 + i * 1.7) * 0.2)
      })
    },
    floor(
      age: number,
      travel: number,
      answered: boolean,
      color: THREE.Color,
      server: number,
      turn: number,
      lift: number,
    ) {
      const on = easeOut((age - 0.3) / 1.4)
      laptopGlow.material.opacity = on * 0.74 * (1 - easeOut((travel - 0.55) / 0.3))
      laptopGlow.material.color.set(answered ? "#ff5a36" : "#ff432c")
      serverGlow.material.opacity = server
      serverGlow.material.color.copy(color)
      shadow.rotation.z = turn
      shadow.material.opacity = on * (1 - lift * 6)
    },
  }
}
