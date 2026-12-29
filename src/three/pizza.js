// The pizza for the ordering demo: toppings drop on as they are chosen.
import {
  CanvasTexture, CircleGeometry, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry,
  Mesh, MeshStandardMaterial, Shape, SRGBColorSpace, TorusGeometry, Vector2,
} from 'three'
import { calm, createStage } from './stage.js'
import { makeMaterials } from './parts.js'

const scales = { Small: 0.78, Medium: 0.89, Large: 1 }
const paint = (color, roughness = 0.6) => new MeshStandardMaterial({ color, roughness })

function randomizer(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

function cheese() {
  const size = 512, canvas = Object.assign(document.createElement('canvas'), { width: size, height: size })
  const c = canvas.getContext('2d'), random = randomizer(11)
  c.fillStyle = '#f3c65b'; c.fillRect(0, 0, size, size)
  for (let i = 0; i < 260; i++) {
    c.globalAlpha = 0.1 + random() * 0.25
    c.fillStyle = ['#fff0b8', '#e79a35', '#ffe08a', '#d9772b'][Math.floor(random() * 4)]
    c.beginPath(); c.ellipse(random() * size, random() * size, 6 + random() * 26, 5 + random() * 16, random() * 3, 0, 7); c.fill()
  }
  c.globalAlpha = 0.45; c.strokeStyle = '#a65a1f'; c.lineWidth = 4
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 4
    c.beginPath(); c.moveTo(256 - Math.cos(a) * 256, 256 - Math.sin(a) * 256); c.lineTo(256 + Math.cos(a) * 256, 256 + Math.sin(a) * 256); c.stroke()
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return new MeshStandardMaterial({ map, roughness: 0.55 })
}

function mushroomSlice() {
  const s = new Shape()
  s.moveTo(-0.035, -0.13); s.lineTo(0.035, -0.13); s.lineTo(0.04, 0); s.lineTo(0.15, 0)
  s.quadraticCurveTo(0.14, 0.14, 0, 0.15); s.quadraticCurveTo(-0.14, 0.14, -0.15, 0); s.lineTo(-0.04, 0); s.closePath()
  return new ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }).rotateX(-Math.PI / 2)
}

const kinds = {
  Pepperoni: () => [new CylinderGeometry(0.17, 0.165, 0.035, 28), paint('#a82a1c', 0.5), 13],
  Mushrooms: () => [mushroomSlice(), paint('#e6d5bd', 0.85), 13],
  'Green peppers': () => [new TorusGeometry(0.13, 0.026, 8, 24, 3.7).rotateX(Math.PI / 2), paint('#3f8f35', 0.4), 12],
  'Black olives': () => [new TorusGeometry(0.062, 0.03, 10, 20).rotateX(Math.PI / 2), paint('#25212b', 0.3), 17],
  Onions: () => [new TorusGeometry(0.15, 0.016, 8, 28, 4.6).rotateX(Math.PI / 2), paint('#dba9cf', 0.4), 12],
  Pineapple: () => [new CylinderGeometry(0.12, 0.12, 0.06, 3), paint('#ffd42e', 0.5), 13],
}

export function createPizza(host, first) {
  const stage = createStage(host, { turn: 0.25, tilt: 0.86, turnRange: [-20, 20], tiltRange: [0.35, 1.35] })
  const m = makeMaterials()
  const board = new Mesh(new CylinderGeometry(1.95, 1.95, 0.12, 96), m.oak)
  board.position.y = -0.16
  board.receiveShadow = true
  stage.scene.add(board)
  const pizza = new Group()
  stage.scene.add(pizza)

  const crust = new Mesh(new LatheGeometry([[0, -0.08], [1.5, -0.08], [1.66, -0.03], [1.7, 0.06], [1.63, 0.15], [1.52, 0.15], [1.46, 0.07], [0, 0.03]].map(([x, y]) => new Vector2(x, y)), 72), paint('#cf8a3e', 0.8))
  const sauce = new Mesh(new CircleGeometry(1.5, 64).rotateX(-Math.PI / 2), paint('#b5301a', 0.5))
  sauce.position.y = 0.072
  const top = new Mesh(new CircleGeometry(1.42, 64).rotateX(-Math.PI / 2), cheese())
  top.position.y = 0.082
  for (const part of [crust, sauce, top]) part.castShadow = part.receiveShadow = true
  crust.material.side = 2
  pizza.add(crust, sauce, top)

  const pieces = []
  let size = scales[first.size], spin = 0

  Object.entries(kinds).forEach(([name, make], k) => {
    const [geometry, material, count] = make(), random = randomizer(97 + k * 131)
    for (let i = 0; i < count; i++) {
      // A sunflower spiral, shifted per topping, spreads the pieces evenly.
      const r = 1.24 * Math.sqrt((i + 0.6) / count), a = i * 2.39996 + k * 1.05 + random() * 0.25
      const piece = new Mesh(geometry, material)
      piece.position.set(Math.cos(a) * r, 0, Math.sin(a) * r)
      piece.rotation.set((random() - 0.5) * 0.16, random() * 6.28, (random() - 0.5) * 0.16)
      piece.castShadow = piece.receiveShadow = true
      piece.visible = false
      pizza.add(piece)
      pieces.push({ piece, name, left: piece.position.x < 0, rest: 0.1 + k * 0.02, wait: 0, fall: 0, y: 0, on: false })
    }
  })

  function dress({ size: name, toppings }) {
    size = scales[name]
    let n = 0
    for (const p of pieces) {
      const where = toppings[p.name]
      const on = where === 'Whole' || (where === 'Left' && p.left) || (where === 'Right' && !p.left)
      if (on && !p.on) Object.assign(p, { y: calm() ? p.rest : 2.4, fall: 0, wait: n++ * 0.035 })
      p.on = on
    }
    stage.draw()
  }

  stage.animate((dt) => {
    let busy = false
    const gap = size - pizza.scale.x
    if (Math.abs(gap) > 0.001) { pizza.scale.setScalar(pizza.scale.x + gap * (calm() ? 1 : Math.min(1, dt * 9))); busy = true }
    if (spin > 0) { const step = Math.min(spin, dt * Math.max(1.2, spin * 2.6)); spin -= step; pizza.rotation.y += step; busy = true }
    for (const p of pieces) {
      p.piece.visible = p.on && p.wait <= 0
      if (!p.on) continue
      if (p.wait > 0) { p.wait -= dt; busy = true; continue }
      if (p.y > p.rest || p.fall < 0) {
        p.fall += 13 * dt
        p.y -= p.fall * dt
        if (p.y <= p.rest) { p.y = p.rest; p.fall = p.fall > 1.6 ? -p.fall * 0.22 : 0 }
        busy = true
      }
      p.piece.position.y = Math.max(p.y, p.rest)
    }
    return busy
  })

  pizza.scale.setScalar(size)
  dress(first)
  stage.snap({ w: 4.1, h: 3.6, y: 0, pad: 0.6 })
  return {
    update: dress,
    twirl() { if (!calm()) { spin = Math.PI * 2; stage.draw() } },
    dispose: stage.dispose,
  }
}
