// The shared 3D stage: renderer, daylight, camera, dragging and picking.
// It draws only while something moves and only while it is on screen.
import {
  Color, DirectionalLight, HemisphereLight, MathUtils, NeutralToneMapping, PCFShadowMap,
  PerspectiveCamera, PMREMGenerator, Raycaster, Scene, Vector2,
  Vector3, WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function createStage(host, { turn = 0.5, turnRange = [-0.85, 1.05], tilt = 0.24, tiltRange = [0.04, 0.75], onPick, onHover }) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 0.95
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  host.append(canvas)

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const surroundings = pmrem.fromScene(room, 0.04)
  scene.environment = surroundings.texture
  scene.environmentIntensity = 0.42
  room.dispose()
  pmrem.dispose()

  scene.add(new HemisphereLight(new Color('#ffffff'), new Color('#b48a5a'), 0.7))
  const sun = new DirectionalLight('#fff0d8', 2.5)
  sun.position.set(7, 15, 11)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  sun.shadow.radius = 4
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 })
  scene.add(sun, sun.target)

  const camera = new PerspectiveCamera(24, 1, 0.1, 200)
  // What the camera must keep in view. `now` eases towards `goal`.
  const goal = { turn, tilt, w: 8, h: 10, x: 0, y: 5, z: 0, pad: 1.5 }
  const now = { ...goal }
  const look = new Vector3()

  function aim() {
    const half = Math.tan(MathUtils.degToRad(camera.fov / 2))
    const away = Math.max(now.h / 2 / half, now.w / 2 / (half * camera.aspect)) + now.pad
    look.set(now.x, now.y, now.z)
    camera.position.set(
      now.x + Math.sin(now.turn) * Math.cos(now.tilt) * away,
      now.y + Math.sin(now.tilt) * away,
      now.z + Math.cos(now.turn) * Math.cos(now.tilt) * away,
    )
    camera.lookAt(look)
  }

  // Small name tags that stay beside a part of the model as it turns.
  let tags = []
  const spot = new Vector3()
  function placeTags() {
    const { clientWidth: w, clientHeight: h } = host
    for (const { element, at } of tags) {
      spot.copy(typeof at === 'function' ? at() : at).project(camera)
      const x = ((spot.x + 1) / 2) * w, y = ((1 - spot.y) / 2) * h
      const flip = x + element.offsetWidth + 14 > w
      element.classList.toggle('flip', flip)
      element.style.transform = `translate(${flip ? x - element.offsetWidth - 10 : x + 10}px, ${y - 13}px)`
      element.style.visibility = x < 0 || x > w || y < 8 || y > h - 8 ? 'hidden' : 'visible'
    }
  }

  const frames = new Set()
  let request = 0, last = 0, visible = true
  function tick(time) {
    request = 0
    const dt = Math.min((time - last) / 1000 || 0.016, 0.05)
    last = time
    let busy = false
    for (const key in goal) {
      const gap = goal[key] - now[key]
      if (Math.abs(gap) < 0.0005) now[key] = goal[key]
      else { now[key] += gap * (calm() ? 1 : 1 - Math.exp(-7 * dt)); busy = true }
    }
    for (const frame of frames) if (frame(dt)) busy = true
    aim()
    renderer.render(scene, camera)
    placeTags()
    if (busy) draw()
    else last = 0
  }
  function draw() { if (!request && visible) request = requestAnimationFrame(tick) }

  const resized = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host
    if (!w || !h) return
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    draw()
  })
  resized.observe(host)
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; draw() })
  seen.observe(host)

  // Dragging sideways turns the model; vertical swipes still scroll the page.
  const ray = new Raycaster(), point = new Vector2()
  let targets = [], held = null, moved = 0
  const hit = (event) => {
    const box = canvas.getBoundingClientRect()
    point.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2)
    ray.setFromCamera(point, camera)
    return ray.intersectObjects(targets, false)[0]?.object.userData.level
  }
  const on = {
    pointerdown(e) { held = { x: e.clientX, y: e.clientY }; moved = 0; canvas.setPointerCapture(e.pointerId) },
    pointermove(e) {
      if (!held) {
        const level = hit(e)
        canvas.style.cursor = level === undefined ? 'grab' : 'pointer'
        onHover?.(level)
        return
      }
      const dx = e.clientX - held.x, dy = e.clientY - held.y
      moved += Math.abs(dx) + Math.abs(dy)
      held = { x: e.clientX, y: e.clientY }
      if (moved < 5) return
      canvas.style.cursor = 'grabbing'
      goal.turn = MathUtils.clamp(goal.turn - dx * 0.007, ...turnRange)
      if (e.pointerType === 'mouse') goal.tilt = MathUtils.clamp(goal.tilt + dy * 0.004, ...tiltRange)
      draw()
    },
    pointerup(e) {
      if (held && moved < 5) { const level = hit(e); if (level !== undefined) onPick?.(level) }
      held = null
      canvas.style.cursor = 'grab'
    },
    pointercancel() { held = null },
    pointerleave() { if (!held) onHover?.(undefined) },
  }
  for (const type in on) canvas.addEventListener(type, on[type])

  return {
    scene, sun, draw,
    frame(options) { Object.assign(goal, options); draw() },
    snap(options) { Object.assign(goal, options); Object.assign(now, goal); draw() },
    animate(fn) { frames.add(fn); draw() },
    tag(list) {
      tags.forEach((t) => t.element.remove())
      tags = list.map(([text, at]) => {
        const element = Object.assign(document.createElement('span'), { className: 'tag', textContent: text })
        element.setAttribute('aria-hidden', 'true')
        host.append(element)
        return { element, at }
      })
      draw()
    },
    pickable(list) { targets = list },
    dispose() {
      cancelAnimationFrame(request)
      visible = false
      resized.disconnect()
      seen.disconnect()
      clear(scene)
      surroundings.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      tags.forEach((t) => t.element.remove())
      canvas.remove()
    },
  }
}

export function clear(group) {
  group.traverse((o) => {
    o.geometry?.dispose()
    for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose() }
  })
}
