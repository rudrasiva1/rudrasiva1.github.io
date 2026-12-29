// The hero model: a four-storey wooden building with a working elevator.
import { Group, MathUtils, Mesh, MeshBasicMaterial, BoxGeometry, PointLight } from 'three'
import { calm, createStage } from './stage.js'
import {
  block, car as makeCar, chartBoard, codeScreen, figure, makeMaterials, orderScreen, rod, sheetBoard, tree,
} from './parts.js'

const H = 2.05         // floor to floor
const LEVELS = 4
const SHAFT = -2.55    // centre of the hoistway
const DOOR = -1.66     // hoistway edge
const ease = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2)

// Rooms, ground floor first. Each stands on y = 0 between x = -1.6 and 3.6.
const rooms = [
  function analytics(m) {
    const g = new Group()
    ;[0.4, 0.65, 0.55, 0.95, 1.25].forEach((h, i) =>
      g.add(block(i === 4 ? m.signal : m.blue, 0.26, h, 0.26, 1.15 + i * 0.4, h / 2 + 0.12, -0.2)))
    g.add(block(m.oak, 2.2, 0.12, 0.6, 1.95, 0.06, -0.2))
    g.add(block(m.oak, 1.7, 0.98, 0.05, 0.2, 1.25, -1.46), block(chartBoard(), 1.6, 0.88, 0.03, 0.2, 1.25, -1.42))
    return g
  },
  function estimating(m) {
    const g = new Group()
    g.add(block(m.oak, 2.5, 1.5, 0.05, 0.7, 1.13, -1.46), block(sheetBoard(), 2.4, 1.4, 0.03, 0.7, 1.13, -1.42))
    const top = block(m.birch, 1.35, 0.06, 0.85, 2.6, 0.82, -0.3)
    top.rotation.x = 0.28
    const plan = block(m.card, 1, 0.015, 0.6, 2.6, 0.862, -0.29)
    plan.rotation.x = 0.28
    g.add(top, plan, block(m.oak, 0.08, 0.78, 0.6, 2.1, 0.39, -0.3), block(m.oak, 0.08, 0.78, 0.6, 3.1, 0.39, -0.3))
    return g
  },
  function systems(m) {
    const g = new Group()
    g.add(block(m.oak, 1.9, 0.75, 0.55, 0.75, 0.375, -0.1), block(m.birch, 2.05, 0.07, 0.68, 0.75, 0.78, -0.1))
    const till = block(orderScreen(), 0.55, 0.4, 0.04, 0.4, 1.08, -0.05)
    till.rotation.x = -0.2
    g.add(till, rod(m.dark, 0.04, 0.16, 0.4, 0.88, -0.1), block(m.card, 0.26, 0.2, 0.26, 1.25, 0.92, -0.1))
    for (const y of [0.1, 0.72, 1.34]) g.add(block(m.birch, 1.35, 0.05, 0.5, 2.85, y, -1.15))
    for (const x of [2.18, 3.52]) g.add(block(m.birch, 0.05, 1.8, 0.5, x, 0.9, -1.15))
    ;[[2.45, 0.32], [2.9, 0.32], [3.3, 0.26], [2.5, 0.94], [3.15, 0.98], [2.75, 1.54]].forEach(([x, y], i) =>
      g.add(block([m.oak, m.card, m.blue][i % 3], 0.34, y > 1.5 ? 0.35 : 0.36, 0.34, x, y, -1.1)))
    return g
  },
  function software(m) {
    const g = new Group()
    g.add(block(m.birch, 2, 0.07, 0.8, 1.3, 0.75, -0.6))
    for (const x of [0.4, 2.2]) g.add(block(m.oak, 0.07, 0.72, 0.7, x, 0.36, -0.6))
    for (const [x, turn] of [[0.93, 0.16], [1.72, -0.16]]) {
      const s = block(codeScreen(), 0.72, 0.45, 0.04, x, 1.16, -0.75)
      s.rotation.y = turn
      g.add(s, rod(m.dark, 0.03, 0.2, x, 0.88, -0.78))
    }
    g.add(block(m.card, 0.5, 0.025, 0.16, 1.3, 0.8, -0.4))
    g.add(rod(m.signal, 0.2, 0.09, 1.3, 0.47, 0.1), rod(m.dark, 0.035, 0.44, 1.3, 0.22, 0.1))
    const plant = tree(m, 3.1, -0.9, 0.85)
    plant.position.y = 0.3
    g.add(rod(m.card, 0.2, 0.34, 3.1, 0.17, -0.9), plant)
    return g
  },
]

export function createBuilding(host, { onSelect }) {
  const stage = createStage(host, {
    turn: -0.28,
    onPick: (level) => onSelect(LEVELS - 1 - level),
    onHover: (level) => { if (level !== hover) { hover = level; stage.draw() } },
  })
  const m = makeMaterials()
  const model = new Group()
  model.position.x = -0.1
  stage.scene.add(model)
  let hover

  // Ground, trees and the building itself.
  model.add(block(m.oak, 9.6, 0.22, 5.6, 0, -0.25, 0.25), block(m.grass, 9.3, 0.08, 5.3, 0, -0.12, 0.25))
  model.add(block(m.card, 1.4, 0.03, 1.2, 0.5, -0.07, 2.3))
  model.add(tree(m, 4.25, 1.7, 1.35), tree(m, 3.5, 2.35, 0.95), tree(m, -4.3, 1.6, 1.15), tree(m, -4.3, -1.3, 1.5))

  const top = LEVELS * H
  model.add(block(m.card, 7.3, top, 0.08, 0.04, top / 2, -1.55))
  // The right side stays open, so the rooms can be seen from an angle.
  for (const z of [-1.5, 1.5]) model.add(block(m.oak, 0.1, top, 0.1, 3.66, top / 2, z))
  for (let level = 0; level <= LEVELS; level++) {
    model.add(block(level === LEVELS ? m.oak : m.birch, 5.4, 0.14, 3.2, 1.02, level * H - 0.07, 0))
  }

  // Hoistway: posts, rails, a glass front, and the sheave on top.
  for (const x of [SHAFT - 0.98, DOOR]) for (const z of [-1.5, 1.5]) model.add(block(m.oak, 0.12, top + 0.7, 0.12, x, top / 2 + 0.35, z))
  model.add(block(m.oak, 2.1, 0.14, 3.2, SHAFT - 0.05, top + 0.7, 0))
  for (const z of [-1.05, 1.05]) model.add(block(m.steel, 0.05, top + 0.6, 0.05, SHAFT - 0.86, top / 2 + 0.3, z))
  const wheel = new Group()
  wheel.position.set(SHAFT, top + 1.12, -0.35)
  const rim = rod(m.steel, 0.36, 0.14)
  wheel.add(rim, block(m.signal, 0.62, 0.17, 0.09), block(m.signal, 0.09, 0.17, 0.62))
  wheel.rotation.z = Math.PI / 2
  const spin = new Group()
  spin.add(...wheel.children)
  wheel.add(spin)
  model.add(wheel, block(m.dark, 0.5, 0.42, 0.5, SHAFT + 0.55, top + 0.99, -0.35))

  const cab = makeCar(m, 1.5, 1.6, 1.7)
  cab.position.set(SHAFT, 0, 0.2)
  const cabLight = new PointLight('#ffe2b0', 3, 3.5)
  cabLight.position.set(0, 1.4, 0)
  cab.add(cabLight)
  const weight = block(m.dark, 1, 1.05, 0.16, SHAFT, 0, -1.2)
  const rope = block(m.dark, 0.035, 1, 0.035, SHAFT, 0, 0.0)
  const weightRope = block(m.dark, 0.035, 1, 0.035, SHAFT, 0, -0.71)
  weightRope.position.z = -1.1
  model.add(cab, weight, rope, weightRope)

  const lights = [], doors = [], targets = []
  for (let level = 0; level < LEVELS; level++) {
    const room = rooms[level](m)
    room.position.y = level * H
    model.add(room)
    const lamp = new PointLight('#ffd9a0', 0, 5.5, 1.6)
    lamp.position.set(1, level * H + 1.65, 0.6)
    model.add(lamp)
    lights.push(lamp)
    for (const side of [1, -1]) {
      const door = block(m.steel, 0.04, 1.6, 0.48, DOOR, level * H + 0.8, 0.2 + side * 0.24)
      door.userData.side = side
      model.add(door)
      doors.push({ door, level, side })
    }
    // Wall beside the doors, and a generous invisible area to click.
    model.add(block(m.card, 0.05, H - 0.14, 1.0, DOOR, level * H + H / 2 - 0.07, -1.0))
    const area = new Mesh(new BoxGeometry(7.5, H, 3.3), new MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 }))
    area.position.set(0, (level + 0.5) * H, 0)
    area.userData.level = level
    model.add(area)
    targets.push(area)
  }
  stage.pickable(targets)

  const person = figure(m)
  model.add(person)

  // One ride is a list of short steps; a new call replaces what is left of it.
  const s = { y: 0, open: 0, walk: 0, level: 0 }
  let steps = [], step = null, clock = 0, stride = 0
  const move = (key, to, seconds) => ({ key, to, seconds })

  function goTo(level, instantly = calm()) {
    s.level = level
    if (instantly) { Object.assign(s, { y: level * H, open: 1, walk: 1 }); steps = []; step = null; stage.draw(); return }
    const distance = Math.abs(level * H - s.y) / H
    step = null
    steps = distance < 0.001
      ? [move('open', 1, 0.45), move('walk', 1, 0.9)]
      : [
          ...(s.walk > 0 ? [move('open', 1, 0.2), move('walk', 0, 0.55 * s.walk + 0.1)] : []),
          ...(s.open > 0 ? [move('open', 0, 0.35)] : []),
          move('y', level * H, 0.75 + distance * 0.5),
          move('open', 1, 0.45),
          move('walk', 1, 0.95),
        ]
    stage.draw()
  }

  stage.animate((dt) => {
    let busy = false
    if (!step && steps.length) { step = steps.shift(); step.from = s[step.key]; clock = 0 }
    if (step) {
      busy = true
      clock += dt
      const k = Math.min(clock / step.seconds, 1)
      s[step.key] = MathUtils.lerp(step.from, step.to, ease(k))
      if (step.key === 'walk') stride += dt * 13
      if (k === 1) step = null
    }

    cab.position.y = s.y
    weight.position.y = top - s.y - 0.65
    rope.scale.y = top + 1.1 - s.y - 1.6
    rope.position.y = s.y + 1.6 + rope.scale.y / 2
    weightRope.scale.y = top + 1.1 - weight.position.y - 0.52
    weightRope.position.y = weight.position.y + 0.52 + weightRope.scale.y / 2
    spin.rotation.y = s.y / 0.36
    const here = Math.round(s.y / H)
    for (const { door, level, side } of doors) {
      const open = level === here && Math.abs(s.y - level * H) < 0.01 ? s.open : 0
      door.position.z = 0.2 + side * (0.24 + open * 0.43)
    }

    const walking = step?.key === 'walk'
    const swing = walking ? Math.sin(stride) : 0
    person.position.set(MathUtils.lerp(SHAFT, -0.35, s.walk), s.y + 0.08 * (1 - s.walk) + Math.abs(swing) * 0.05, MathUtils.lerp(0.2, 0.75, s.walk))
    person.rotation.z = swing * 0.05
    person.userData.swing(swing * 0.6)

    lights.forEach((lamp, level) => {
      const want = level === s.level ? 9 : level === hover ? 5 : 1.2
      const gap = want - lamp.intensity
      if (Math.abs(gap) > 0.02) { lamp.intensity += gap * Math.min(dt * 6, 1); busy = true } else lamp.intensity = want
    })
    return busy
  })

  stage.snap({ w: 10.2, h: 11.6, y: 3.95 })
  return { goTo: (index, instantly) => goTo(LEVELS - 1 - index, instantly), dispose: stage.dispose }
}
