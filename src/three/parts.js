// Pieces of the wooden model: materials, blocks, the elevator car and the figure.
import {
  BoxGeometry, CanvasTexture, CapsuleGeometry, CylinderGeometry, Group, IcosahedronGeometry,
  LatheGeometry, Mesh, MeshStandardMaterial, RepeatWrapping, SphereGeometry, SRGBColorSpace, Vector2,
} from 'three'

function picture(w, h, paint) {
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
  paint(canvas.getContext('2d'), w, h)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function grain(base, dark) {
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const texture = picture(512, 512, (c, w, h) => {
    c.fillStyle = base
    c.fillRect(0, 0, w, h)
    c.strokeStyle = dark
    for (let i = 0; i < 90; i++) {
      const y = random() * h, wave = 2 + random() * 5
      c.globalAlpha = 0.05 + random() * 0.16
      c.lineWidth = 0.6 + random() * 2.2
      c.beginPath()
      for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin((x / w) * Math.PI * 2) * wave)
      c.stroke()
    }
  })
  texture.wrapS = texture.wrapT = RepeatWrapping
  return texture
}

const plain = (color, roughness = 0.75, extra) => new MeshStandardMaterial({ color, roughness, ...extra })

export const makeMaterials = () => ({
  birch: new MeshStandardMaterial({ map: grain('#ecd3a8', '#a8763c'), roughness: 0.7 }),
  oak: new MeshStandardMaterial({ map: grain('#c4915a', '#6d4520'), roughness: 0.65 }),
  card: plain('#f6f3ec', 0.95),
  leaf: plain('#73996a', 1, { flatShading: true }),
  grass: plain('#a3ba87', 1),
  steel: plain('#b9c0c9', 0.32, { metalness: 0.85 }),
  dark: plain('#465672', 0.6),
  blue: plain('#6485b5', 0.6),
  signal: plain('#e88862', 0.55),
  glass: plain('#dcebff', 0.08, { transparent: true, opacity: 0.2, depthWrite: false }),
})

export function block(material, w, h, d, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(new BoxGeometry(w, h, d), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = !material.transparent
  mesh.receiveShadow = true
  return mesh
}

export function rod(material, r, h, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(new CylinderGeometry(r, r, h, 28), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

export function tree(m, x, z, size) {
  const group = new Group()
  group.add(rod(m.oak, 0.05, 0.7, 0, 0.35))
  for (const [dx, y, dz, r] of [[0, 1, 0, 0.42], [0.2, 0.78, 0.12, 0.28], [-0.2, 0.84, -0.06, 0.3]]) {
    const crown = new Mesh(new IcosahedronGeometry(r, 1), m.leaf)
    crown.position.set(dx, y, dz)
    crown.castShadow = true
    group.add(crown)
  }
  group.position.set(x, 0, z)
  group.scale.setScalar(size)
  return group
}

// A turned wooden peg figure, like the ones in architects' models.
export function figure(m) {
  const group = new Group()
  const outline = [[0, 0], [0.17, 0], [0.18, 0.05], [0.15, 0.42], [0.17, 0.66], [0.11, 0.82], [0, 0.84]]
  const body = new Mesh(new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), 28), m.blue)
  const head = new Mesh(new SphereGeometry(0.155, 28, 20), m.birch)
  head.position.y = 0.97
  const arm = new Mesh(new CapsuleGeometry(0.035, 0.3, 4, 10), m.blue)
  const other = arm.clone()
  arm.position.set(0, 0.55, 0.19)
  other.position.set(0, 0.55, -0.19)
  for (const part of [body, head, arm, other]) part.castShadow = true
  group.add(body, head, arm, other)
  group.userData.swing = (angle) => { arm.rotation.z = angle; other.rotation.z = -angle }
  return group
}

export function car(m, w, h, d) {
  const group = new Group()
  group.add(
    block(m.signal, w, 0.08, d, 0, 0.04),
    block(m.signal, w, 0.1, d, 0, h - 0.05),
    block(m.birch, w, h - 0.18, 0.05, 0, h / 2, -d / 2 + 0.03),
    block(m.birch, 0.05, h - 0.18, d, -w / 2 + 0.03, h / 2),
    block(m.glass, w, h - 0.18, 0.03, 0, h / 2, d / 2 - 0.02),
    block(m.signal, 0.07, h, 0.07, -w / 2 + 0.035, h / 2, d / 2 - 0.035),
    block(m.signal, 0.07, h, 0.07, w / 2 - 0.035, h / 2, d / 2 - 0.035),
  )
  return group
}

const screen = (w, h, paint) => {
  const map = picture(w, h, paint)
  return new MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.5 })
}

export const codeScreen = () => screen(256, 160, (c, w, h) => {
  c.fillStyle = '#2f3f5c'; c.fillRect(0, 0, w, h)
  const colors = ['#8fb2ff', '#ffb08f', '#e9eeff', '#9fd8b0']
  const widths = [90, 130, 60, 150, 110, 40, 120, 70]
  widths.forEach((length, i) => {
    c.fillStyle = colors[i % 4]; c.fillRect(18 + (i % 3) * 14, 16 + i * 17, length, 7)
  })
})

export const sheetBoard = () => screen(512, 300, (c, w, h) => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h)
  c.fillStyle = '#1f7a4d'; c.fillRect(0, 0, w, 34)
  c.fillStyle = '#e6ebe8'; c.fillRect(0, 34, w, 28); c.fillRect(0, 34, 40, h)
  c.strokeStyle = '#b8c3bd'; c.lineWidth = 2
  for (let x = 40; x < w; x += 94) { c.beginPath(); c.moveTo(x, 34); c.lineTo(x, h); c.stroke() }
  for (let y = 62; y < h; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke() }
  c.fillStyle = '#4b5a55'
  for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) c.fillRect(52 + k * 94, 72 + r * 30, 30 + ((r * 7 + k * 13) % 40), 9)
  c.strokeStyle = '#e88862'; c.lineWidth = 6; c.strokeRect(322, 122, 94, 30)
})

export const orderScreen = () => screen(200, 140, (c, w, h) => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h)
  const colors = ['#e88862', '#6485b5', '#8fae6b', '#e8c27a', '#6485b5', '#e88862']
  colors.forEach((color, i) => { c.fillStyle = color; c.fillRect(12 + (i % 3) * 42, 14 + (i >> 1 > 1 ? 1 : i > 2 ? 1 : 0) * 58, 34, 48) })
  c.fillStyle = '#465672'; c.fillRect(144, 14, 44, 106)
})

export const chartBoard = () => screen(400, 220, (c, w, h) => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h)
  c.strokeStyle = '#d5dbe6'; c.lineWidth = 2
  for (let y = 40; y < h; y += 40) { c.beginPath(); c.moveTo(20, y); c.lineTo(w - 20, y); c.stroke() }
  c.strokeStyle = '#6485b5'; c.lineWidth = 8; c.lineJoin = 'round'; c.beginPath()
  ;[150, 128, 140, 96, 104, 66, 44].forEach((y, i) => c.lineTo(30 + i * 56, y))
  c.stroke()
})
