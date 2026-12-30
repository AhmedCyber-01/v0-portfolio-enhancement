import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { type Materials, RED, add, canvasTexture, clamp, lerp } from "./kit"

export const WIDTH = 1.02
export const DEPTH = 0.7
const ROWS = ["1234567890-=", "qwertyuiop[]", "asdfghjkl;'", "zxcvbnm,./"]

export function createLaptop(mat: Materials, screen: THREE.Texture, font: string) {
  const group = new THREE.Group()
  const box = (parent: THREE.Object3D, [w, h, d]: number[], [x, y, z]: number[], material: THREE.Material, round = 0) =>
    add(parent, round ? new RoundedBoxGeometry(w, h, d, 3, round) : new THREE.BoxGeometry(w, h, d), material, x, y, z)

  // base, touchpad, and the dark bed under the keys
  box(group, [WIDTH, 0.045, DEPTH], [0, 0.03, 0], mat.body, 0.018)
  box(group, [0.3, 0.003, 0.17], [0, 0.0535, 0.235], mat.dark)
  box(group, [WIDTH * 0.9, 0.003, 0.36], [0, 0.0525, -0.075], mat.hole)

  // keys
  const keys: { x: number; z: number; w: number; down: number }[] = []
  const byLetter: Record<string, number> = {}
  ROWS.forEach((row, i) =>
    [...row].forEach((letter, j) => {
      byLetter[letter] = keys.length
      keys.push({ x: -0.405 + j * 0.0735 + [0, 0.01, 0.02, 0.035][i], z: -0.215 + i * 0.072, w: 0.064, down: 0 })
    }),
  )
  byLetter[" "] = keys.length
  keys.push({ x: 0, z: 0.073, w: 0.4, down: 0 })
  for (const x of [-0.35, -0.27, 0.27, 0.35]) keys.push({ x, z: 0.073, w: 0.066, down: 0 })
  const keyMaterial = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.55, metalness: 0.1 })
  // a key glows by itself once its colour is brighter than the dark plastic
  keyMaterial.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n totalEmissiveRadiance += max(vColor.rgb - vec3(.05), vec3(0.));",
    )
  }
  const keyMesh = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 0.018, 0.062, 2, 0.006), keyMaterial, keys.length)
  keyMesh.frustumCulled = false
  group.add(keyMesh)

  // lid and screen
  const lid = new THREE.Group()
  lid.position.set(0, 0.055, -DEPTH / 2 + 0.01)
  group.add(lid)
  box(lid, [WIDTH, 0.66, 0.022], [0, 0.335, -0.012], mat.body, 0.01)
  box(lid, [WIDTH - 0.03, 0.63, 0.004], [0, 0.336, 0], mat.hole)
  const face = add(
    lid,
    new THREE.PlaneGeometry(WIDTH - 0.07, (WIDTH - 0.07) * 0.625),
    new THREE.MeshBasicMaterial({ map: screen }),
    0,
    0.338,
    0.0035,
  )

  // my initial on the back, for anyone who spins it round
  const initial = canvasTexture(256, 256, (x) => {
    x.fillStyle = RED
    x.font = `700 230px ${font}`
    x.textAlign = "center"
    x.fillText("A", 128, 212)
  }).texture
  const logo = add(
    lid,
    new THREE.PlaneGeometry(0.2, 0.2),
    new THREE.MeshBasicMaterial({ map: initial, transparent: true }),
    0,
    0.34,
    -0.0245,
  )
  logo.rotation.y = Math.PI

  const light = new THREE.PointLight(RED, 0.25, 1.6, 1.8)
  light.position.set(0, 0.35, 0.14)
  group.add(light)

  const place = new THREE.Matrix4()
  const tint = new THREE.Color()
  const red = new THREE.Color(RED)

  return {
    group,
    lid,
    face,
    light,
    type(text: string) {
      for (const letter of text) if (letter in byLetter) keys[byLetter[letter]].down = 1
    },
    /* sweep is how far the opening wave of light has got. near is the mouse, if it is over the keys. */
    keys(dt: number, sweep: number, near: THREE.Vector3 | null) {
      keys.forEach((key, i) => {
        key.down *= Math.exp(-dt * 8)
        let glow = 0
        if (near) glow = Math.max(0, 1 - Math.hypot(near.x - key.x, (near.z - key.z) * 0.8) / 0.2) * 0.5
        const wave = sweep - (key.x + 0.5)
        if (wave > 0 && wave < 0.5) glow = Math.max(glow, (1 - wave * 2) * 0.8)
        place.makeScale(key.w, 1, 1).setPosition(key.x, 0.062 - key.down * 0.008, key.z)
        keyMesh.setMatrixAt(i, place)
        keyMesh.setColorAt(i, tint.setRGB(0.049, 0.026, 0.022).lerp(red, clamp(Math.max(key.down, glow))))
      })
      keyMesh.instanceMatrix.needsUpdate = true
      if (keyMesh.instanceColor) keyMesh.instanceColor.needsUpdate = true
    },
    /* 0 is shut and 1 is open. It can go a little past 1 so the lid settles. */
    open(amount: number) {
      lid.rotation.x = lerp(1.54, -0.22, amount)
    },
  }
}
