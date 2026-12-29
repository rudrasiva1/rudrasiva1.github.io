// The configurator model. It is rebuilt when the configuration changes, and the
// camera moves in when one part (entrance, cab, hoistway...) is chosen.
import { BoxGeometry, CanvasTexture, Group, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, PointLight, SRGBColorSpace, TorusGeometry, Vector3 } from 'three'
import { calm, clear, createStage } from './stage.js'
import { block, makeMaterials, rod } from './parts.js'

const widths = { 1500: 1.5, 2500: 1.85, 3500: 2.25 }
const PIT = 0.85
const DOOR = 0.9       // clear opening
const CZ = 0.1         // centre line of the car and doors
const v = (x, y, z) => new Vector3(x, y, z)

function floorSign(number) {
  const canvas = Object.assign(document.createElement('canvas'), { width: 64, height: 40 })
  const c = canvas.getContext('2d')
  c.fillStyle = '#3c4b66'; c.fillRect(0, 0, 64, 40)
  c.fillStyle = '#ffc0a6'; c.font = '700 30px sans-serif'; c.textAlign = 'center'; c.fillText(number, 32, 31)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return new MeshBasicMaterial({ map })
}

export function createElevator(host, first) {
  const stage = createStage(host, { turn: 0.55, tilt: 0.16, turnRange: [-1.1, 1.5], onPick: (level) => call(level) })
  let model, move, spots, focus, doors, target = 0, at = 0, open = 0, floorH = 1.4, part = first.part

  const call = (level) => { target = level; stage.draw() }

  function cabin(m, w, h, d, finish) {
    const g = new Group()
    const wall = { Wood: m.birch, Steel: m.steel, White: m.card }[finish]
    const lit = new MeshBasicMaterial({ color: '#fff3d6' })
    g.add(block(m.signal, w, 0.07, d, 0, 0.035), block(m.signal, w, 0.08, d, 0, h - 0.04), block(m.dark, w - 0.12, 0.012, d - 0.1, 0, 0.076))
    g.add(block(wall, w - 0.04, h - 0.15, 0.04, 0, h / 2, -d / 2 + 0.03), block(wall, 0.04, h - 0.15, d, -w / 2 + 0.03, h / 2))
    // Panel joints, so that the finish reads as wall panels.
    for (const k of [-1, 0, 1]) g.add(block(m.dark, 0.012, h - 0.16, 0.006, (k * w) / 4, h / 2, -d / 2 + 0.054))
    g.add(block(m.glass, w, h - 0.15, 0.02, 0, h / 2, d / 2 - 0.02))
    for (const x of [-w / 2 + 0.03, w / 2 - 0.03]) g.add(block(m.signal, 0.05, h, 0.05, x, h / 2, d / 2 - 0.03))
    const rail = rod(m.steel, 0.018, w - 0.35, 0, h * 0.42, -d / 2 + 0.11)
    rail.rotation.z = Math.PI / 2
    g.add(rail)
    for (const x of [-w / 2 + 0.25, w / 2 - 0.25]) g.add(block(m.steel, 0.03, 0.03, 0.07, x, h * 0.42, -d / 2 + 0.07))
    // Operating panel with its floor buttons.
    const px = -w / 2 + 0.06
    g.add(block(m.steel, 0.02, h * 0.5, 0.22, px, h * 0.52, 0.12), block(m.dark, 0.012, h * 0.08, 0.13, px + 0.012, h * 0.7, 0.12))
    for (let r = 0; r < 4; r++) for (const z of [-0.045, 0.045]) {
      const b = rod(lit, 0.02, 0.016, px + 0.014, h * (0.36 + r * 0.075), 0.12 + z)
      b.rotation.z = Math.PI / 2
      g.add(b)
    }
    for (const x of [-w / 4, w / 4]) for (const z of [-d / 5, d / 5]) g.add(rod(lit, 0.075, 0.012, x, h - 0.085, z))
    const lamp = new PointLight('#ffe9c4', 1.6, 2.4)
    lamp.position.set(0, h * 0.75, 0.1)
    g.add(lamp)
    return g
  }

  function build({ type, stops, capacity, doorType, finish }) {
    if (model) { stage.scene.remove(model); clear(model) }
    model = new Group()
    stage.scene.add(model)
    const m = makeMaterials()
    m.soil = new MeshStandardMaterial({ color: '#a5774c', roughness: 1 })
    const box = (...a) => { const b = block(...a); model.add(b); return b }

    // Tall buildings get slightly shorter floors so that they still fit.
    const total = stops <= 5 ? stops * 1.4 : 7 * (stops / 5) ** 0.42
    floorH = total / stops
    const w = widths[capacity], d = 1.5, carH = Math.min(floorH * 0.84, 1.15)
    const traction = type === 'Traction', hydraulic = type === 'Hydraulic'
    const wide = w + 0.5, side = wide / 2, top = total + (type === 'MRL' ? 0.95 : 0.5)
    const doorH = carH * 0.9
    const back = -0.35

    // Ground, cut away at the front to show the pit.
    const left = -side - 1.3, right = side + 1.6
    for (const [x, width, z, depth] of [[(left - side) / 2, 1.3, 0, 3.4], [(right + side) / 2, 1.6, 0, 3.4], [0, wide, -1.48, 0.44]]) {
      box(m.soil, width, PIT, depth, x, -PIT / 2 - 0.08, z)
      box(m.grass, width, 0.06, depth, x, -0.08, z)
    }
    box(m.oak, right - left + 0.15, 0.14, 3.55, (left + right) / 2, -PIT - 0.11, 0)

    for (const x of [-side, side]) for (const z of [-1.2, 1]) box(m.oak, 0.09, top + PIT, 0.09, x, (top - PIT) / 2, z)
    box(m.card, wide, top + PIT, 0.05, 0, (top - PIT) / 2, -1.24)
    box(m.oak, wide + 0.1, 0.1, 2.3, 0, top, -0.1)
    const railX = w / 2 + 0.11
    // Both rails stand on the side wall, clear of the doorway.
    const rails = [-0.4, 0.5]
    for (const z of rails) {
      box(m.steel, 0.07, top + PIT, 0.05, -railX, (top - PIT) / 2, z)
      for (let y = 0; y < top; y += Math.max(floorH, 0.9)) box(m.dark, 0.13, 0.04, 0.13, -railX - 0.07, y + 0.4, z)
    }

    // Landings: floor, wall, door frame, two door panels, call button and sign.
    const targets = []
    doors = []
    const wallX = side + 0.03, dark = m.dark
    const button = new MeshBasicMaterial({ color: '#e88862' })
    for (let level = 0; level < stops; level++) {
      const y = level * floorH, z0 = CZ - DOOR / 2, z1 = CZ + DOOR / 2
      box(m.birch, 1.2, 0.08, 2.3, side + 0.65, y - 0.04, -0.1)
      box(m.card, 0.05, floorH - 0.08, z0 + 1.2, wallX, y + floorH / 2 - 0.04, (z0 - 1.2) / 2)
      box(m.card, 0.05, floorH - 0.08, 1 - z1, wallX, y + floorH / 2 - 0.04, (z1 + 1) / 2)
      box(m.card, 0.05, floorH - doorH - 0.08, DOOR, wallX, y + (floorH + doorH) / 2 - 0.04, CZ)
      for (const z of [z0 - 0.03, z1 + 0.03]) box(m.steel, 0.12, doorH + 0.06, 0.06, wallX + 0.02, y + doorH / 2 + 0.03, z)
      box(m.steel, 0.12, 0.06, DOOR + 0.12, wallX + 0.02, y + doorH + 0.03, CZ)
      box(dark, 0.14, 0.015, DOOR, wallX, y + 0.008, CZ)
      box(m.steel, 0.02, 0.2 * carH, 0.09, wallX + 0.035, y + doorH * 0.5, z1 + 0.19)
      const press = rod(button, 0.022, 0.02, wallX + 0.05, y + doorH * 0.5, z1 + 0.19)
      press.rotation.z = Math.PI / 2
      model.add(press)
      const sign = box(floorSign(level + 1), 0.03, 0.12 * carH + 0.02, 0.2, wallX + 0.04, y + doorH + 0.06 + 0.1 * carH, CZ)
      sign.castShadow = false
      for (const k of [0, 1]) {
        const panel = box(m.steel, 0.025, doorH, DOOR / 2 - 0.008, wallX - 0.02 - (doorType === 'Side' ? k * 0.03 : 0), y + doorH / 2, 0)
        const shut = CZ + (k ? DOOR / 4 : -DOOR / 4)
        const travel = doorType === 'Side' ? (k ? -DOOR : -DOOR / 2) * 0.96 : (k ? 1 : -1) * (DOOR / 2) * 0.96
        doors.push({ panel, level, shut, travel })
      }
      const area = new Mesh(new BoxGeometry(wide + 1.3, floorH, 2.5), new MeshBasicMaterial({ transparent: true, opacity: 0, colorWrite: false, depthWrite: false }))
      area.position.set(0.5, y + floorH / 2, 0)
      area.userData.level = level
      model.add(area)
      targets.push(area)
    }
    stage.pickable(targets)

    const cab = cabin(m, w, carH, d, finish)
    cab.position.z = CZ
    model.add(cab)

    // Pit: buffers and a ladder.
    const buffer = (x, z, h) => {
      model.add(rod(m.dark, 0.14, 0.04, x, -PIT + 0.02, z), rod(m.signal, 0.1, 0.04, x, -PIT + h, z), rod(m.steel, 0.03, h, x, -PIT + h / 2, z))
      for (let y = 0.08; y < h - 0.03; y += 0.06) {
        const coil = new Mesh(new TorusGeometry(0.08, 0.016, 8, 24), m.steel)
        coil.rotation.x = Math.PI / 2 + 0.12
        coil.position.set(x, -PIT + y, z)
        model.add(coil)
      }
    }
    if (hydraulic) { buffer(-w / 4 - 0.1, CZ, 0.42); buffer(w / 4 + 0.1, CZ, 0.42) } else { buffer(0, CZ, 0.42); buffer(0, -1.0, 0.34) }
    for (const z of [0.55, 0.82]) box(m.steel, 0.03, PIT + 0.35, 0.03, side - 0.1, -PIT / 2 + 0.17, z)
    for (let y = -PIT + 0.14; y < 0.35; y += 0.18) box(m.steel, 0.025, 0.025, 0.27, side - 0.1, y, 0.685)

    spots = {
      Entrance: null, Whole: [],
      Pit: [['Buffer', v(hydraulic ? w / 4 + 0.1 : 0.1, -PIT + 0.42, CZ)], ['Ladder', v(side - 0.1, 0.1, 0.7)], ['Guide rail', v(-railX, 0.1, 0.52)]],
      Cab: [['Operating panel', () => v(-w / 2 + 0.08, cab.position.y + carH * 0.72, 0.22)], ['Handrail', () => v(w * 0.1, cab.position.y + carH * 0.42, -0.5)], ['Ceiling lights', () => v(w / 4, cab.position.y + carH - 0.09, 0.4)]],
    }

    let wheelAt
    if (hydraulic) {
      // Piston under the car, with its power unit at the lowest landing.
      const piston = rod(m.steel, 0.1, 1, 0, 0, CZ), ux = -side - 0.62
      model.add(piston, rod(m.dark, 0.17, 0.5, 0, -PIT + 0.25, CZ))
      box(m.blue, 0.6, 0.55, 0.75, ux, 0.28, -0.2)
      model.add(rod(m.signal, 0.13, 0.25, ux, 0.67, -0.2), rod(m.steel, 0.04, 0.2, ux + 0.2, 0.62, 0.05))
      const pipe = rod(m.dark, 0.035, 0.6, -side - 0.1, 0.12, -0.2)
      pipe.rotation.z = Math.PI / 2
      model.add(pipe)
      move = (y) => { cab.position.y = y; piston.scale.y = y + PIT; piston.position.y = (y - PIT) / 2 }
      spots.Machine = [['Motor and pump', v(ux, 0.75, -0.2)], ['Oil tank', v(ux - 0.1, 0.25, 0.18)], ['Oil line', v(-side - 0.1, 0.12, -0.15)]]
      spots.Hoistway = [['Guide rail', v(-railX, total * 0.72, 0.52)], ['Piston', () => v(0.08, cab.position.y * 0.5, CZ + 0.1)], ['Rail bracket', v(-railX - 0.05, 0.4 + Math.max(floorH, 0.9), 0.55)]]
    } else {
      const wheelY = traction ? top + 0.62 : top - 0.42, r = traction ? 0.34 : 0.2
      wheelAt = wheelY
      const wheel = new Group()
      wheel.position.set(0, wheelY, back)
      wheel.rotation.z = Math.PI / 2
      const spin = new Group()
      spin.add(rod(m.steel, r, 0.2), block(m.signal, r * 1.7, 0.23, 0.08), block(m.signal, 0.08, 0.23, r * 1.7))
      wheel.add(spin)
      model.add(wheel)
      if (traction) {
        // Machine room above the hoistway, open at the front.
        box(m.birch, wide + 0.3, 1.25, 0.07, 0, top + 0.68, -1.2)
        box(m.oak, wide + 0.4, 0.09, 2.4, 0, top + 1.34, -0.1)
        for (const x of [-side - 0.1, side + 0.1]) box(m.birch, 0.07, 1.25, 2.2, x, top + 0.68, -0.1)
        box(m.blue, 0.5, 0.5, 0.55, 0.42, top + 0.5, back)
        box(m.dark, 0.36, 0.85, 0.3, -side + 0.25, top + 0.48, -0.9)
        spots.Machine = [['Sheave', v(-0.05, wheelY + 0.25, back + 0.1)], ['Motor', v(0.6, top + 0.55, back + 0.28)], ['Controller', v(-side + 0.25, top + 0.75, -0.75)]]
      } else {
        box(m.blue, 0.42, 0.32, 0.36, 0.34, wheelY, back)
        box(m.steel, wide, 0.09, 0.12, 0, wheelY - 0.28, back)
        spots.Machine = [['Sheave', v(-0.08, wheelY + 0.12, back + 0.1)], ['Motor', v(0.5, wheelY, back + 0.18)], ['Support beam', v(-side * 0.6, wheelY - 0.28, back + 0.06)]]
      }
      const weightH = Math.min(0.9, floorH * 0.7)
      const weight = box(m.dark, w * 0.7, weightH, 0.16, 0, 0, -1.0)
      const rope = box(m.dark, 0.035, 1, 0.035, 0, 0, 0)
      const weightRope = box(m.dark, 0.035, 1, 0.035, 0, 0, -1.0)
      const highest = total - floorH
      move = (y) => {
        cab.position.y = y
        weight.position.y = highest - y + weightH / 2 + 0.05
        rope.scale.y = wheelY - y - carH
        rope.position.y = y + carH + rope.scale.y / 2
        weightRope.scale.y = wheelY - weight.position.y - weightH / 2
        weightRope.position.y = wheelY - weightRope.scale.y / 2
        spin.rotation.y = y / r
      }
      spots.Hoistway = [['Guide rail', v(-railX, total * 0.62, 0.52)], ['Counterweight', () => v(-w * 0.2, weight.position.y, -0.9)], ['Hoist ropes', () => v(0, cab.position.y + carH + 0.25, 0)]]
    }

    const middle = Math.floor((stops - 1) / 2), ey = middle * floorH
    spots.Entrance = [['Floor indicator', v(wallX + 0.06, ey + doorH + 0.06 + 0.1 * carH, CZ - 0.05)], ['Call button', v(wallX + 0.06, ey + doorH * 0.5, CZ + DOOR / 2 + 0.19)], ['Door panels', v(wallX, ey + doorH * 0.68, CZ - 0.12)], ['Sill', v(wallX + 0.05, ey + 0.01, CZ - 0.25)]]

    const tall = top + (traction ? 1.5 : 0.2)
    focus = {
      Whole: { view: { x: 0.1, y: (tall - PIT) / 2 - 0.05, z: 0, w: wide + 3.9, h: tall + PIT + 1.4, pad: 1.5, turn: 0.45, tilt: 0.14 }, stop: stops - 1 },
      Entrance: { view: { x: wallX, y: ey + floorH * 0.46, z: 0.05, w: 2.5, h: floorH * 1.3, pad: 1.2, turn: 1.12, tilt: 0.1 }, stop: middle },
      Cab: { view: { x: 0, y: 0, z: CZ, w: w + 0.7, h: carH + 0.5, pad: 1, turn: 0.42, tilt: 0.06 }, stop: middle, follow: carH / 2 },
      Hoistway: { view: { x: 0, y: total * 0.5, z: -0.2, w: wide + 1.5, h: Math.min(total, 5.2) + 0.6, pad: 1.2, turn: -0.38, tilt: 0.12 }, stop: Math.min(1, stops - 1) },
      Machine: hydraulic
        ? { view: { x: -side - 0.45, y: 0.4, z: -0.1, w: 2, h: 1.6, pad: 1, turn: -0.35, tilt: 0.25 }, stop: middle }
        : { view: { x: 0, y: traction ? top + 0.65 : wheelAt - 0.22, z: back, w: wide + 0.7, h: 1.7, pad: 1.3, turn: 0.3, tilt: 0.05 }, stop: middle },
      Pit: { view: { x: 0, y: -0.2, z: 0, w: wide + 1.1, h: 1.9, pad: 1.3, turn: 0.22, tilt: 0.2 }, stop: Math.min(1, stops - 1) },
    }
    at = Math.min(at, stops - 1)
    target = Math.min(target, stops - 1)
  }

  stage.animate((dt) => {
    const gap = target - at, near = Math.abs(gap) < 0.002
    let busy = true
    if (calm()) { at = target; open = 1; busy = false }
    else if (near) { at = target; open = Math.min(1, open + dt * 1.4); busy = open < 1 }
    else if (open > 0) open = Math.max(0, open - dt * 1.8)
    // Eases out near the landing, with a steady top speed in between.
    else at += Math.sign(gap) * Math.min(Math.abs(gap) * 3.2, 2.6, Math.abs(gap) / dt) * dt
    move(at * floorH)
    const k = open * open * (3 - 2 * open), here = Math.round(at)
    for (const { panel, level, shut, travel } of doors) panel.position.z = shut + (level === here && Math.abs(at - here) < 0.003 ? k * travel : 0)
    if (focus[part].follow) stage.frame({ y: at * floorH + focus[part].follow })
    return busy
  })

  function look(immediately) {
    const { view, stop } = focus[part]
    target = stop
    stage.tag(spots[part])
    stage[immediately ? 'snap' : 'frame']({ ...view, ...(focus[part].follow ? { y: at * floorH + focus[part].follow } : {}) })
  }
  build(first)
  look(true)

  return {
    update(config) {
      build(config)
      part = config.part
      look()
    },
    dispose: stage.dispose,
  }
}
