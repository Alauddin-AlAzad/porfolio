import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  LatheGeometry,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  Shape,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { BOARD_TABS, drawBoardScreen } from './billboardScreen'
import { drawBangladeshFlag, drawCertificateCard, drawExitSign, drawPoster, drawRoofSign, drawStandHint, drawWallDocument } from './resumeStandArt'

// A low-poly park built only from three.js primitives and canvas textures (no external models).
// Colours come from the --color-scene-* tokens in index.css.

const HOME = { target: new Vector3(0, 2, -2), radius: 27, polar: 1.08, azimuth: 0 }
const LIMITS = { azimuth: 0.7, polarMin: 0.8, polarMax: 1.25, radiusMin: 18, radiusMax: 38 }
// Flying to and from the billboard: a smooth glide that eases out, about 1.8 s like the reference
const FLIGHT_SECONDS = 1.8
const easeOutCubic = (x) => 1 - (1 - x) ** 3
// Up close the billboard frame fills about this share of the view, with the ground and lamps around it
const FOCUS_SHARE = 0.56
// The résumé stand flight in the reference is slower, about 3 s, starting and ending slowly
const STAND_FLIGHT_SECONDS = 3
const easeInOutCubic = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2)
const FLAG = { poleHeight: 10.8, length: 3.4 }

function readTokens() {
  const css = getComputedStyle(document.documentElement)
  return (name) => css.getPropertyValue(`--color-scene-${name}`).trim() || 'gray'
}

function readFonts() {
  const css = getComputedStyle(document.documentElement)
  return {
    heading: css.getPropertyValue('--font-heading').trim() || 'sans-serif',
    body: css.getPropertyValue('--font-body').trim() || 'sans-serif',
  }
}

function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function fitText(ctx, text, maxWidth, size, weight, family) {
  let px = size
  ctx.font = `${weight} ${px}px ${family}`
  while (px > 10 && ctx.measureText(text).width > maxWidth) {
    px -= 2
    ctx.font = `${weight} ${px}px ${family}`
  }
  return px
}

function mat(color, extra = {}) {
  return new MeshStandardMaterial({ color: new Color(color), flatShading: true, roughness: 0.9, ...extra })
}

function mesh(geometry, material, { x = 0, y = 0, z = 0, ry = 0, shadow = true } = {}) {
  const m = new Mesh(geometry, material)
  m.position.set(x, y, z)
  m.rotation.y = ry
  m.castShadow = shadow
  m.receiveShadow = true
  return m
}

function skyTexture(top, middle, bottom) {
  return canvasTexture(4, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, top)
    g.addColorStop(0.5, middle)
    g.addColorStop(1, bottom)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  })
}

function pineTree(t, scale = 1) {
  const g = new Group()
  g.add(mesh(new CylinderGeometry(0.18, 0.25, 1.2, 6), mat(t('trunk')), { y: 0.6 }))
  const leaf = mat(t('pine'))
  ;[
    [1.5, 1.8, 1.6],
    [1.15, 1.5, 2.5],
    [0.8, 1.2, 3.3],
  ].forEach(([r, h, y]) => g.add(mesh(new ConeGeometry(r, h, 7), leaf, { y })))
  g.scale.setScalar(scale)
  return g
}

function roundTree(t, scale = 1, shade = 'leaf-1') {
  const g = new Group()
  g.add(mesh(new CylinderGeometry(0.2, 0.3, 1.6, 6), mat(t('trunk')), { y: 0.8 }))
  const leaf = mat(t(shade))
  g.add(mesh(new IcosahedronGeometry(1.3, 0), leaf, { y: 2.4 }))
  g.add(mesh(new IcosahedronGeometry(0.9, 0), leaf, { x: 0.8, y: 2.0, z: 0.3 }))
  g.add(mesh(new IcosahedronGeometry(0.8, 0), leaf, { x: -0.7, y: 2.1, z: -0.2 }))
  g.scale.setScalar(scale)
  return g
}

function bench(t) {
  const g = new Group()
  const wood = mat(t('wood'))
  const metal = mat(t('metal'), { metalness: 0.4, roughness: 0.6 })
  g.add(mesh(new BoxGeometry(2.4, 0.12, 0.7), wood, { y: 0.55 }))
  const back = mesh(new BoxGeometry(2.4, 0.5, 0.1), wood, { y: 0.95, z: -0.33 })
  back.rotation.x = -0.15
  g.add(back)
  ;[-1, 1].forEach((side) => g.add(mesh(new BoxGeometry(0.1, 0.55, 0.6), metal, { x: side * 1.05, y: 0.27 })))
  return g
}

function streetLamp(t) {
  const g = new Group()
  const metal = mat(t('metal'), { metalness: 0.5, roughness: 0.5 })
  g.add(mesh(new CylinderGeometry(0.08, 0.14, 3.6, 8), metal, { y: 1.8 }))
  g.add(mesh(new CylinderGeometry(0.3, 0.2, 0.2, 6), metal, { y: 3.65 }))
  const bulbMaterial = mat(t('lamp-glow'), { emissive: new Color(t('lamp-glow')), emissiveIntensity: 0 })
  g.add(mesh(new BoxGeometry(0.34, 0.4, 0.34), bulbMaterial, { y: 3.95, shadow: false }))
  g.add(mesh(new ConeGeometry(0.32, 0.3, 4), metal, { y: 4.3, ry: Math.PI / 4 }))
  const light = new PointLight(new Color(t('lamp-glow')), 0, 14, 2)
  light.position.y = 3.9
  g.add(light)
  return { group: g, bulbMaterial, light }
}

function marker(t) {
  const m = mesh(new ConeGeometry(0.28, 0.6, 4), mat(t('marker'), { emissive: new Color(t('marker')), emissiveIntensity: 0.4 }), { shadow: false })
  m.rotation.x = Math.PI
  return m
}

// Upright name with depth: the same text cut out of a canvas, stacked in thin slices.
function extrudedText(t, text, fonts, width, depth) {
  const size = 200
  const probe = document.createElement('canvas').getContext('2d')
  probe.font = `800 ${size}px ${fonts.heading}`
  const textWidth = Math.max(1, Math.ceil(probe.measureText(text).width))
  const texture = canvasTexture(textWidth + 40, Math.round(size * 1.25), (ctx, w, h) => {
    ctx.font = `800 ${size}px ${fonts.heading}`
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'white'
    ctx.fillText(text, 20, h / 2 + size * 0.06)
  })
  const { width: cw, height: chh } = texture.image
  const height = (width * chh) / cw
  const geometry = new PlaneGeometry(width, height)
  geometry.translate(0, height / 2 - height * 0.12, 0)
  const g = new Group()
  const slices = 16
  const side = new MeshStandardMaterial({ map: texture, color: new Color(t('name-side')), alphaTest: 0.5, roughness: 0.8, side: DoubleSide })
  for (let i = 0; i < slices; i += 1) {
    const slice = new Mesh(geometry, side)
    slice.position.z = -depth + (i / slices) * depth
    g.add(slice)
  }
  const face = new Mesh(geometry, new MeshStandardMaterial({ map: texture, color: new Color(t('name')), alphaTest: 0.5, roughness: 0.55 }))
  face.castShadow = true
  g.add(face)
  return g
}

function billboard(t, { width, height, texture, emissive = 0.35 }) {
  const g = new Group()
  const frame = mat(t('billboard-frame'))
  const wood = mat(t('trunk'))
  const legY = height / 2 + 1.6
  ;[-width / 3, 0, width / 3].forEach((x) => g.add(mesh(new BoxGeometry(0.4, legY, 0.4), wood, { x, y: legY / 2 - 0.2 })))
  g.add(mesh(new BoxGeometry(width + 0.6, height + 0.6, 0.4), frame, { y: legY + height / 2 - 0.4 }))
  const screenMaterial = new MeshStandardMaterial({ map: texture, emissive: new Color('white'), emissiveMap: texture, emissiveIntensity: emissive, roughness: 0.6 })
  const screenMesh = mesh(new PlaneGeometry(width, height), screenMaterial, { y: legY + height / 2 - 0.4, z: 0.21, shadow: false })
  g.add(screenMesh)
  g.userData.screenMesh = screenMesh
  g.userData.screen = { center: new Vector3(0, legY + height / 2 - 0.4, 0.21), width: width + 0.6, height: height + 0.6 }
  g.userData.screenMaterial = screenMaterial
  return g
}

function balloon(t, color, label) {
  const g = new Group()
  const points = []
  for (let i = 0; i <= 12; i += 1) {
    const a = (i / 12) * Math.PI
    const r = Math.sin(a) * 1.6 * (i < 6 ? 1 : 1 - (i - 6) * 0.06)
    points.push(new Vector2(Math.max(r, 0.25), -Math.cos(a) * 2))
  }
  const texture = canvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = t('balloon-ink')
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    fitText(ctx, label, w * 0.22, 64, 800, 'Manrope, sans-serif')
    ctx.fillText(label, w * 0.25, h / 2)
    ctx.fillText(label, w * 0.75, h / 2)
  })
  const envelope = mesh(new LatheGeometry(points, 14), new MeshStandardMaterial({ map: texture, flatShading: true, roughness: 0.7 }), { y: 0 })
  envelope.rotation.x = Math.PI
  g.add(envelope)
  g.add(mesh(new BoxGeometry(0.6, 0.5, 0.6), mat(t('wood')), { y: -2.9 }))
  const rope = mat(t('metal'))
  ;[[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].forEach(([x, z]) =>
    g.add(mesh(new CylinderGeometry(0.02, 0.02, 0.9, 3), rope, { x, y: -2.3, z, shadow: false })),
  )
  return g
}

function pondShape() {
  const s = new Shape()
  s.moveTo(-5, 0)
  s.bezierCurveTo(-5, -2.6, -1, -3, 0.5, -2)
  s.bezierCurveTo(2, -1, 3, -2.8, 5, -2)
  s.bezierCurveTo(6.4, -1.2, 6, 1.6, 3.6, 2)
  s.bezierCurveTo(1.6, 2.4, 0.8, 1.2, -1, 2.2)
  s.bezierCurveTo(-3, 3, -5, 2, -5, 0)
  return s
}

export function createParkScene(container, { content, night, reducedMotion, onSelect, onHover }) {
  const t = readTokens()
  const fonts = readFonts()
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.domElement.style.display = 'block'
  renderer.domElement.style.touchAction = 'none'
  container.appendChild(renderer.domElement)

  const scene = new Scene()
  const camera = new PerspectiveCamera(45, 1, 0.1, 400)
  const daySky = skyTexture(t('sky-top'), t('sky-middle'), t('sky-top'))
  const nightSky = skyTexture(t('sky-night-top'), t('sky-night-bottom'), t('sky-night-top'))
  scene.fog = new Fog(new Color(t('fog')), 45, 140)

  const hemi = new HemisphereLight(new Color(t('sky-middle')), new Color(t('grass-dark')), 1.6)
  scene.add(hemi)
  const sun = new DirectionalLight(new Color(t('sun')), 2.4)
  sun.position.set(-18, 26, 14)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 80 })
  sun.shadow.bias = -0.0005
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(sun)

  // Island, water and grass
  scene.add(mesh(new CircleGeometry(220, 48), mat(t('water'), { roughness: 0.3, metalness: 0.1 }), { y: -0.45, shadow: false }).rotateX(-Math.PI / 2))
  scene.add(mesh(new CylinderGeometry(28, 29, 1.4, 48), mat(t('sand')), { y: -0.7 }))
  const grass = mat(t('grass'))
  ;[
    [-14, -12, 15],
    [14, -14, 11],
    [14, 5, 5],
    [-20, 2, 8],
  ].forEach(([x, z, r]) => {
    const patch = mesh(new CircleGeometry(r, 18), grass, { x, y: 0.02, z, shadow: false })
    patch.rotation.x = -Math.PI / 2
    scene.add(patch)
  })
  const stone = mat(t('stone'))
  for (let i = 0; i < 12; i += 1) scene.add(mesh(new BoxGeometry(1.9, 0.12, 1.6), stone, { x: -9 + i * 2, y: 0.06, z: -6.2 }))

  // Trees, kept to the back and sides so the front stays open
  const rand = (() => {
    let s = 7
    return () => ((s = (s * 16807) % 2147483647) / 2147483647)
  })()
  for (let i = 0; i < 46; i += 1) {
    const angle = MathUtils.lerp(Math.PI * 0.95, Math.PI * 2.05, rand())
    const dist = MathUtils.lerp(16, 26, rand())
    const x = Math.cos(angle) * dist
    const z = Math.sin(angle) * dist
    if (z > 4 && Math.abs(x) < 20) continue
    const tree = rand() > 0.45 ? pineTree(t, MathUtils.lerp(0.8, 1.5, rand())) : roundTree(t, MathUtils.lerp(0.8, 1.3, rand()), rand() > 0.5 ? 'leaf-1' : 'leaf-2')
    tree.position.set(x, 0, z)
    tree.rotation.y = rand() * Math.PI
    scene.add(tree)
  }

  // Benches and lamps along the walkway
  ;[[-6, -4.6, 0], [4, -4.6, 0], [-16, 4, 1.1]].forEach(([x, z, ry]) => {
    const b = bench(t)
    b.position.set(x, 0, z)
    b.rotation.y = ry
    scene.add(b)
  })
  const lamps = [[-9, -5], [-1, -5], [8, -5], [-15, -1]].map(([x, z]) => {
    const lamp = streetLamp(t)
    lamp.group.position.set(x, 0, z)
    scene.add(lamp.group)
    return lamp
  })

  const interactives = []
  const markers = []
  const focusTargets = {}
  const register = (group, action, markerY, focus) => {
    group.userData.action = action
    interactives.push(group)
    if (markerY != null) {
      const m = marker(t)
      m.position.set(0, markerY, 0)
      m.userData.baseY = markerY
      group.add(m)
      markers.push(m)
    }
    if (focus) focusTargets[action] = { group, ...focus }
  }

  // Main billboard: shows CLICK ME, then the Projects / Skills / Experience menu up close
  const boardCanvas = document.createElement('canvas')
  boardCanvas.width = 2048
  boardCanvas.height = 1126
  const boardContext = boardCanvas.getContext('2d')
  const mainTexture = new CanvasTexture(boardCanvas)
  mainTexture.colorSpace = SRGBColorSpace
  mainTexture.anisotropy = 8
  const boardState = { open: false, tab: BOARD_TABS[0], hover: null, regions: [] }
  function redrawBoard() {
    boardState.regions = drawBoardScreen(boardContext, boardCanvas.width, boardCanvas.height, { t, fonts, content, ...boardState })
    mainTexture.needsUpdate = true
  }
  redrawBoard()
  const main = billboard(t, { width: 10, height: 5.5, texture: mainTexture })
  const frameTop = main.userData.screen.center.y + main.userData.screen.height / 2
  const lampMetal = mat(t('metal'), { metalness: 0.5, roughness: 0.5 })
  const lampFace = mat(t('lamp-glow'), { emissive: new Color(t('lamp-glow')), emissiveIntensity: 0.6 })
  ;[-3.6, -1.2, 1.2, 3.6].forEach((x) => {
    main.add(mesh(new BoxGeometry(0.12, 0.7, 0.12), lampMetal, { x, y: frameTop + 0.3, z: 0 }))
    main.add(mesh(new BoxGeometry(0.12, 0.12, 0.7), lampMetal, { x, y: frameTop + 0.6, z: 0.3 }))
    const head = mesh(new BoxGeometry(0.8, 0.32, 0.5), lampMetal, { x, y: frameTop + 0.62, z: 0.75 })
    head.rotation.x = 0.55
    main.add(head)
    const face = mesh(new PlaneGeometry(0.7, 0.24), lampFace, { x, y: frameTop + 0.5, z: 0.97, shadow: false })
    face.rotation.x = 0.55 + Math.PI / 2
    main.add(face)
  })
  // Neon EXIT sign on the left of the frame, used to leave the menu
  const exitTexture = canvasTexture(128, 400, (ctx, w, h) => {
    ctx.fillStyle = t('screen')
    ctx.fillRect(0, 0, w, h)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `500 64px ${fonts.body}`
    ctx.shadowColor = t('exit')
    ctx.shadowBlur = 16
    ctx.fillStyle = t('exit')
    ;['E', 'X', 'I', 'T'].forEach((letter, i) => ctx.fillText(letter, w / 2, h * (0.17 + i * 0.22)))
  })
  const exitSign = new Group()
  exitSign.add(mesh(new BoxGeometry(0.8, 2.4, 0.35), mat(t('billboard-frame')), {}))
  const exitFace = mesh(new PlaneGeometry(0.62, 2.2), new MeshStandardMaterial({ map: exitTexture, emissive: new Color('white'), emissiveMap: exitTexture, emissiveIntensity: 0.5 }), { z: 0.18, shadow: false })
  exitSign.add(exitFace)
  exitSign.position.set(-5.85, main.userData.screen.center.y + 1.2, 0)
  exitSign.traverse((o) => (o.userData.boardAction = 'exit'))
  main.add(exitSign)
  // Framed like the reference: the board in the middle of the view, EXIT sign and lamps in sight.
  // On narrow screens the frame and EXIT sign still fit side to side.
  main.userData.screen = { ...main.userData.screen, center: main.userData.screen.center.clone().setX(-0.3), share: FOCUS_SHARE, minWidth: 13.2 }
  main.position.set(0, 0, -10)
  scene.add(main)
  register(main, 'billboard', frameTop + 1.6, { screen: main.userData.screen })

  // Résumé stand: a booth with a roof sign, a key hint, shelves of certificate cards,
  // framed documents on the back wall, a drinks fridge, a lit poster beside it and an EXIT sign
  const stand = content.stand
  const kiosk = new Group()
  const kioskBody = mat(t('kiosk'))
  const shelf = mat(t('stand-counter'))
  kiosk.add(mesh(new BoxGeometry(7, 0.25, 3.6), kioskBody, { y: 0.125, z: 0.1 }))
  kiosk.add(mesh(new BoxGeometry(7, 3.9, 0.2), kioskBody, { y: 2.1, z: -1.6 }))
  ;[-3.4, 3.4].forEach((x) => kiosk.add(mesh(new BoxGeometry(0.25, 3.9, 3.6), kioskBody, { x, y: 2.1, z: 0.1 })))
  kiosk.add(mesh(new PlaneGeometry(6.5, 3.6), mat(t('stand-wall')), { y: 2.05, z: -1.49, shadow: false }))
  // Roof with a thick front band carrying the sign, and a smaller band on the left side
  kiosk.add(mesh(new BoxGeometry(7.8, 0.28, 4.6), kioskBody, { y: 4.25, z: 0.2 }))
  kiosk.add(mesh(new BoxGeometry(7.8, 0.95, 0.14), kioskBody, { y: 3.85, z: 2.43 }))
  const roofSign = canvasTexture(2048, 220, (ctx, w, h) => drawRoofSign(ctx, w, h, { t, fonts, title: stand.title }))
  kiosk.add(mesh(new PlaneGeometry(7.4, 0.78), new MeshStandardMaterial({ map: roofSign, roughness: 0.7 }), { y: 3.85, z: 2.51, shadow: false }))
  kiosk.add(mesh(new BoxGeometry(0.14, 0.95, 4.6), kioskBody, { x: -3.83, y: 3.85, z: 0.2 }))
  const sideSign = canvasTexture(1024, 220, (ctx, w, h) => drawRoofSign(ctx, w, h, { t, fonts, title: stand.sideTitle }))
  kiosk.add(mesh(new PlaneGeometry(3.6, 0.78), new MeshStandardMaterial({ map: sideSign, roughness: 0.7 }), { x: -3.91, y: 3.85, z: 0.4, ry: -Math.PI / 2, shadow: false }))
  // Light tubes under the roof
  const tube = mat(t('stand-light'), { emissive: new Color(t('stand-light')), emissiveIntensity: 0.6 })
  ;[-1.7, 1.7].forEach((x) => kiosk.add(mesh(new BoxGeometry(2.9, 0.08, 0.16), tube, { x, y: 3.28, z: 1.95, shadow: false })))
  // Key hint hanging under the roof; taps on an entry work like the key
  const hintCanvas = document.createElement('canvas')
  hintCanvas.width = 1800
  hintCanvas.height = 300
  const hintTexture = new CanvasTexture(hintCanvas)
  hintTexture.colorSpace = SRGBColorSpace
  hintTexture.anisotropy = 4
  const hintState = { hover: null, regions: [] }
  const redrawHint = () => {
    hintState.regions = drawStandHint(hintCanvas.getContext('2d'), hintCanvas.width, hintCanvas.height, { t, fonts, hint: stand.hint, keys: stand.keys, hover: hintState.hover })
    hintTexture.needsUpdate = true
  }
  redrawHint()
  const hintMesh = mesh(new PlaneGeometry(4.8, 0.8), new MeshStandardMaterial({ map: hintTexture, transparent: true, roughness: 0.8 }), { x: -0.75, y: 2.85, z: 1.6, shadow: false })
  kiosk.add(hintMesh)
  // Counter with two stepped shelves of certificate cards in front
  kiosk.add(mesh(new BoxGeometry(5.1, 0.12, 1.5), shelf, { x: -0.75, y: 1.9, z: 0.95 }))
  kiosk.add(mesh(new BoxGeometry(5.1, 1.8, 1.0), kioskBody, { x: -0.75, y: 1.0, z: 0.75 }))
  const cardAccents = [t('lamp-glow'), t('card'), t('water'), t('kiosk'), t('sign')]
  const cards = []
  ;[{ y: 1.25, z: 1.5, count: 5 }, { y: 0.45, z: 1.75, count: 4 }].forEach((row, r) => {
    kiosk.add(mesh(new BoxGeometry(5.1, 0.08, r === 0 ? 0.55 : 0.8), shelf, { x: -0.75, y: row.y - 0.06, z: row.z - (r === 0 ? 0.1 : 0.25) }))
    for (let i = 0; i < row.count; i += 1) {
      const index = cards.length
      const cert = stand.certificates[index % Math.max(stand.certificates.length, 1)]
      const texture = canvasTexture(320, 240, (ctx, w, h) =>
        drawCertificateCard(ctx, w, h, { t, fonts, title: cert?.title ?? '', issuer: cert?.issuer ?? '', accent: cardAccents[index % cardAccents.length] }),
      )
      const spacing = 4.6 / row.count
      const card = mesh(new BoxGeometry(0.72, 0.54, 0.04), [kioskBody, kioskBody, kioskBody, kioskBody, new MeshStandardMaterial({ map: texture, roughness: 0.6 }), kioskBody], {
        x: -0.75 - 2.3 + spacing * (i + 0.5),
        y: row.y + 0.27,
        z: row.z,
        shadow: false,
      })
      card.rotation.x = -0.12
      card.userData.standAction = 'stand:c'
      kiosk.add(card)
      cards.push(card)
    }
  })
  // A stack of printed résumés on the counter
  const paper = mat(t('paper'))
  for (let i = 0; i < 6; i += 1) kiosk.add(mesh(new BoxGeometry(0.85, 0.035, 0.6), paper, { x: -2.6 + (i % 2) * 0.03, y: 1.98 + i * 0.04, z: 0.95, ry: (i % 3) * 0.03, shadow: false }))
  // Framed documents on the back wall, one per education entry
  stand.education.slice(0, 2).forEach((item, i) => {
    const texture = canvasTexture(300, 400, (ctx, w, h) => drawWallDocument(ctx, w, h, { t, fonts, title: item.organization, subtitle: item.role }))
    const frame = mesh(new BoxGeometry(0.75, 1.0, 0.05), [kioskBody, kioskBody, kioskBody, kioskBody, new MeshStandardMaterial({ map: texture, roughness: 0.6 }), kioskBody], { x: -1.6 + i * 1.5, y: 2.85, z: -1.45, shadow: false })
    frame.userData.standAction = 'stand:e'
    kiosk.add(frame)
  })
  // Drinks fridge on the right, glass front with rows of bottles
  kiosk.add(mesh(new BoxGeometry(1.4, 3.3, 1.3), mat(t('stand-fridge')), { x: 2.55, y: 1.9, z: 0.55 }))
  kiosk.add(mesh(new PlaneGeometry(1.15, 3.0), new MeshStandardMaterial({ color: new Color(t('stand-glass')), emissive: new Color(t('stand-glass')), emissiveIntensity: 0.25, transparent: true, opacity: 0.35, roughness: 0.1 }), { x: 2.55, y: 1.95, z: 1.215, shadow: false }))
  const bottleColors = [t('water-light'), t('neon-green'), t('balloon-1'), t('paper')]
  const bottleGeometry = new CylinderGeometry(0.07, 0.08, 0.38, 6)
  for (let r = 0; r < 5; r += 1) {
    kiosk.add(mesh(new BoxGeometry(1.15, 0.04, 1.0), mat(t('metal')), { x: 2.55, y: 0.65 + r * 0.6, z: 0.6, shadow: false }))
    const bottle = mat(bottleColors[r % bottleColors.length])
    for (let i = 0; i < 4; i += 1) kiosk.add(mesh(bottleGeometry, bottle, { x: 2.13 + i * 0.28, y: 0.86 + r * 0.6, z: 0.95, shadow: false }))
  }
  // EXIT sign on the left of the opening
  const exitStand = canvasTexture(160, 520, (ctx, w, h) => drawExitSign(ctx, w, h, { t, fonts, label: stand.exitLabel }))
  const standExit = mesh(new BoxGeometry(0.5, 1.6, 0.1), [kioskBody, kioskBody, kioskBody, kioskBody, new MeshStandardMaterial({ map: exitStand, emissive: new Color('white'), emissiveMap: exitStand, emissiveIntensity: 0.25 }), kioskBody], {
    x: -3.0,
    y: 2.55,
    z: 1.75,
    shadow: false,
  })
  standExit.userData.standAction = 'exit'
  kiosk.add(standExit)
  // Lit poster on a stand beside the booth
  const poster = new Group()
  const posterTexture = canvasTexture(400, 640, (ctx, w, h) => drawPoster(ctx, w, h, { t, fonts, ...stand.poster }))
  poster.add(mesh(new BoxGeometry(1.5, 2.3, 0.3), mat(t('paper')), { y: 1.35 }))
  const posterMaterial = new MeshStandardMaterial({ map: posterTexture, emissive: new Color('white'), emissiveMap: posterTexture, emissiveIntensity: 0.35, roughness: 0.6 })
  poster.add(mesh(new PlaneGeometry(1.3, 2.08), posterMaterial, { y: 1.35, z: 0.16, shadow: false }))
  poster.add(mesh(new BoxGeometry(1.2, 0.2, 0.6), kioskBody, { y: 0.1 }))
  poster.position.set(-4.3, 0, 2.2)
  poster.rotation.y = -0.25
  kiosk.add(poster)
  kiosk.position.set(-11, 0, -4)
  kiosk.rotation.y = 0.45
  scene.add(kiosk)
  // Up close the roof sign spans most of the view, with the lamps on either side, like the reference.
  // The reference takes about 3 s to get there, with a slow start and a slow finish.
  register(kiosk, 'resume', 5.4, {
    screen: { center: new Vector3(-0.2, 2.25, 2.3), width: 7.8, height: 4.7, share: 0.8, flight: { seconds: STAND_FLIGHT_SECONDS, ease: easeInOutCubic } },
  })
  kiosk.userData.screenMaterial = posterMaterial

  // Video boards for the latest streams
  content.videos.slice(0, 2).forEach((video, i) => {
    const texture = canvasTexture(768, 432, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h)
      g.addColorStop(0, t('screen'))
      g.addColorStop(1, i === 0 ? t('neon-pink') : t('water'))
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = t('paper')
      ctx.beginPath()
      ctx.moveTo(w / 2 - 40, h / 2 - 60)
      ctx.lineTo(w / 2 + 60, h / 2)
      ctx.lineTo(w / 2 - 40, h / 2 + 60)
      ctx.closePath()
      ctx.fill()
      ctx.textAlign = 'center'
      fitText(ctx, video.title, w * 0.9, 48, 700, 'Manrope, sans-serif')
      ctx.fillText(video.title, w / 2, h - 70)
      ctx.font = '500 30px Inter, sans-serif'
      if (video.duration) ctx.fillText(video.duration, w / 2, h - 28)
    })
    const board = billboard(t, { width: 5, height: 2.8, texture, emissive: 0.25 })
    board.scale.setScalar(0.9)
    board.position.set(12.5, i === 0 ? 3.2 : 0, -8.5)
    board.rotation.y = -0.55
    scene.add(board)
    register(board, `video:${i}`, null)
  })

  // Bangladesh flag on a tall pole, waving from the hoist
  const poleMetal = mat(t('pole'), { metalness: 0.7, roughness: 0.35, flatShading: false })
  scene.add(mesh(new CylinderGeometry(0.55, 0.7, 0.4, 10), mat(t('stone')), { x: 6.5, y: 0.2, z: -13 }))
  scene.add(mesh(new CylinderGeometry(0.06, 0.11, FLAG.poleHeight, 10), poleMetal, { x: 6.5, y: FLAG.poleHeight / 2, z: -13 }))
  scene.add(mesh(new IcosahedronGeometry(0.17, 1), poleMetal, { x: 6.5, y: FLAG.poleHeight + 0.1, z: -13 }))
  const flagTexture = canvasTexture(1000, 600, (ctx, w, h) => drawBangladeshFlag(ctx, w, h, { t }))
  const flagGeometry = new PlaneGeometry(FLAG.length, FLAG.length * 0.6, 28, 14)
  flagGeometry.translate(FLAG.length / 2, 0, 0)
  const flagBase = flagGeometry.attributes.position.array.slice()
  const flag = new Mesh(flagGeometry, new MeshStandardMaterial({ map: flagTexture, side: DoubleSide, roughness: 0.75 }))
  flag.position.set(6.56, FLAG.poleHeight - 0.25 - FLAG.length * 0.3, -13)
  flag.castShadow = true
  scene.add(flag)

  // Hot air balloons for socials
  const balloonColors = [t('balloon-1'), t('balloon-2'), t('balloon-3')]
  const balloons = content.socials.slice(0, 3).map((social, i) => {
    const b = balloon(t, balloonColors[i % 3], social.label)
    b.position.set(-13 + i * 5, 10 + (i % 2) * 1.2, -14 - i)
    b.userData.baseY = b.position.y
    scene.add(b)
    register(b, `social:${social.id}`, null)
    return b
  })

  // Name in voxels with the headline on the ground
  const name = extrudedText(t, content.name, fonts, 17, 0.7)
  name.position.set(-3.5, 0, 2.6)
  name.rotation.set(-0.18, 0.05, 0)
  scene.add(name)
  const headlineTexture = canvasTexture(1024, 256, (ctx) => {
    ctx.fillStyle = t('paper')
    ctx.font = 'italic 500 56px Inter, sans-serif'
    content.headline.slice(0, 3).forEach((line, i) => ctx.fillText(line, 10, 70 + i * 72))
  })
  const headline = mesh(new PlaneGeometry(9, 2.25), new MeshBasicMaterial({ map: headlineTexture, transparent: true, opacity: 0.9 }), { x: -7, y: 0.03, z: 4.2, shadow: false })
  headline.rotation.x = -Math.PI / 2
  scene.add(headline)

  // Pond with lily pads and reeds
  const pond = mesh(new ExtrudeGeometry(pondShape(), { depth: 0.1, bevelEnabled: false }), mat(t('water'), { roughness: 0.2, metalness: 0.1 }), { x: 1.5, y: 0.02, z: 8.5, shadow: false })
  pond.rotation.x = Math.PI / 2
  pond.scale.set(1, 1, 0.2)
  scene.add(pond)
  const rim = mesh(new ExtrudeGeometry(pondShape(), { depth: 0.1, bevelEnabled: false }), mat(t('rim')), { x: 1.4, y: 0.0, z: 8.5, shadow: false })
  rim.rotation.x = Math.PI / 2
  rim.scale.set(1.1, 1.12, 0.15)
  scene.add(rim)
  const lily = mat(t('lily'))
  ;[[0, 8], [1.1, 8.6], [-0.8, 9], [2.4, 8.2], [0.6, 9.6]].forEach(([x, z], i) =>
    scene.add(mesh(new CylinderGeometry(0.35 + (i % 2) * 0.15, 0.35, 0.05, 10), lily, { x, y: 0.1, z, shadow: false })),
  )
  ;[[0.2, 8.1], [2.3, 8.3]].forEach(([x, z]) => scene.add(mesh(new IcosahedronGeometry(0.18, 0), mat(t('lotus')), { x, y: 0.22, z, shadow: false })))
  const reed = mat(t('reed'))
  ;[[5.8, 7.2], [6.2, 7.8], [-3.5, 7.4], [6.6, 10.4]].forEach(([x, z]) => {
    for (let k = 0; k < 4; k += 1) {
      const stalk = mesh(new CylinderGeometry(0.03, 0.05, 2 + k * 0.3, 4), reed, { x: x + k * 0.15, y: 1 + k * 0.15, z: z + (k % 2) * 0.15 })
      stalk.rotation.z = (k - 1.5) * 0.08
      scene.add(stalk)
      scene.add(mesh(new CylinderGeometry(0.09, 0.09, 0.4, 6), mat(t('trunk')), { x: x + k * 0.15, y: 2 + k * 0.3, z: z + (k % 2) * 0.15, shadow: false }))
    }
  })

  // "Minimal (2D)" sign back to the home page
  const sign = new Group()
  sign.add(mesh(new BoxGeometry(0.2, 1.4, 0.2), mat(t('trunk')), { x: -1, y: 0.7 }))
  sign.add(mesh(new BoxGeometry(0.2, 1.4, 0.2), mat(t('trunk')), { x: 1, y: 0.7 }))
  sign.add(mesh(new BoxGeometry(3, 1.1, 0.3), mat(t('sign')), { y: 1.7 }))
  const signTexture = canvasTexture(512, 180, (ctx, w, h) => {
    ctx.fillStyle = t('paper')
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = t('kiosk-ink')
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    fitText(ctx, content.minimalLabel, w * 0.9, 76, 600, 'Manrope, sans-serif')
    ctx.fillText(content.minimalLabel, w / 2, h / 2)
  })
  sign.add(mesh(new PlaneGeometry(2.6, 0.85), new MeshStandardMaterial({ map: signTexture }), { y: 1.7, z: 0.16, shadow: false }))
  sign.position.set(11, 0, 6)
  sign.rotation.y = -0.3
  scene.add(sign)
  register(sign, 'minimal', 3)

  // Fireflies, shown at night
  const fireflyCount = 70
  const fireflyBase = []
  const fireflyPositions = new Float32Array(fireflyCount * 3)
  for (let i = 0; i < fireflyCount; i += 1) {
    const p = [MathUtils.lerp(-24, 24, rand()), MathUtils.lerp(0.6, 5, rand()), MathUtils.lerp(-22, 4, rand())]
    fireflyBase.push(p)
    fireflyPositions.set(p, i * 3)
  }
  const fireflyGeometry = new BufferGeometry()
  fireflyGeometry.setAttribute('position', new Float32BufferAttribute(fireflyPositions, 3))
  const fireflies = new Points(fireflyGeometry, new PointsMaterial({ color: new Color(t('firefly')), size: 0.22, transparent: true, opacity: 0.9, depthWrite: false }))
  scene.add(fireflies)

  // Day / night
  const screens = interactives.map((g) => g.userData.screenMaterial).filter(Boolean)
  function setNight(isNight) {
    scene.background = isNight ? nightSky : daySky
    scene.fog.color.set(isNight ? t('sky-night-top') : t('fog'))
    hemi.intensity = isNight ? 0.35 : 1.6
    sun.intensity = isNight ? 0.35 : 2.4
    sun.color.set(isNight ? t('moon') : t('sun'))
    lamps.forEach(({ bulbMaterial, light }) => {
      bulbMaterial.emissiveIntensity = isNight ? 2.2 : 0
      light.intensity = isNight ? 40 : 0
    })
    screens.forEach((m) => (m.emissiveIntensity = isNight ? 0.9 : 0.35))
    fireflies.visible = isNight
  }
  setNight(night)

  // Camera: drag to look around, wheel to zoom, smooth flights to a focused object
  const spherical = { ...HOME }
  const camPos = new Vector3()
  const camTarget = HOME.target.clone()
  let focus = null
  let flight = null

  function homePose() {
    const narrow = Math.max(1, 1.25 / camera.aspect)
    const r = spherical.radius * narrow
    const pos = new Vector3(
      spherical.target.x + r * Math.sin(spherical.polar) * Math.sin(spherical.azimuth),
      spherical.target.y + r * Math.cos(spherical.polar),
      spherical.target.z + r * Math.sin(spherical.polar) * Math.cos(spherical.azimuth),
    )
    return { pos, target: spherical.target }
  }

  function focusPose(action) {
    const info = focusTargets[action]
    if (!info) return null
    const { group, screen } = info
    group.updateMatrixWorld()
    const center = group.localToWorld(screen.center.clone())
    const normal = new Vector3(0, 0, 1).transformDirection(group.matrixWorld)
    const vfov = MathUtils.degToRad(camera.fov)
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect)
    const share = screen.share ?? 0.93
    const viewH = screen.height / share
    const viewW = Math.max(screen.width / share, screen.minWidth ?? 0)
    const dist = Math.max(viewH / 2 / Math.tan(vfov / 2), viewW / 2 / Math.tan(hfov / 2))
    return { pos: center.clone().addScaledVector(normal, dist), target: center }
  }

  camPos.copy(homePose().pos)

  function resize() {
    const { clientWidth: w, clientHeight: h } = container
    if (!w || !h) return
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(container)
  resize()

  // Pointer: drag rotates, a short tap selects
  const raycaster = new Raycaster()
  const pointer = new Vector2()
  let down = null
  let hovered = null

  function pick(event) {
    const rect = renderer.domElement.getBoundingClientRect()
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObjects(interactives, true)[0]
    let node = hit?.object
    while (node && !node.userData.action) node = node.parent
    return node ? { node, hit } : null
  }

  // Up close, taps on the billboard land on its menu: a tab, a project tile, "…more" or EXIT
  function boardAction(picked) {
    if (focus !== 'billboard' || picked?.node !== main) return null
    const { object, uv } = picked.hit
    if (object.userData.boardAction) return object.userData.boardAction
    if (object !== main.userData.screenMesh || !uv) return 'none'
    const x = uv.x * boardCanvas.width
    const y = (1 - uv.y) * boardCanvas.height
    const region = boardState.regions.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)
    return region?.action ?? 'none'
  }
  // Up close, taps on the résumé stand land on a key in the hint, a card, a framed document or EXIT
  function standAction(picked) {
    if (focus !== 'resume' || picked?.node !== kiosk) return null
    const { object, uv } = picked.hit
    if (object.userData.standAction) return object.userData.standAction
    if (object !== hintMesh || !uv) return 'none'
    const x = uv.x * hintCanvas.width
    const y = (1 - uv.y) * hintCanvas.height
    return hintState.regions.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)?.action ?? 'none'
  }
  function setStandHover(action) {
    const next = action?.startsWith('stand:') && hintState.regions.some((r) => r.action === action) ? action.slice(6) : null
    if (next === hintState.hover) return
    hintState.hover = next
    redrawHint()
  }
  function setBoardHover(action) {
    const next = action && action !== 'none' && action !== 'exit' ? action : null
    if (next === boardState.hover) return
    boardState.hover = next
    redrawBoard()
  }

  function onPointerDown(event) {
    down = { x: event.clientX, y: event.clientY, azimuth: spherical.azimuth, polar: spherical.polar }
    renderer.domElement.setPointerCapture(event.pointerId)
  }
  function onPointerMove(event) {
    if (down && !focus) {
      spherical.azimuth = MathUtils.clamp(down.azimuth - (event.clientX - down.x) * 0.004, -LIMITS.azimuth, LIMITS.azimuth)
      spherical.polar = MathUtils.clamp(down.polar - (event.clientY - down.y) * 0.003, LIMITS.polarMin, LIMITS.polarMax)
    }
    if (event.pointerType !== 'mouse') return
    const picked = pick(event)
    const onStand = standAction(picked)
    setStandHover(onStand)
    if (onStand) {
      renderer.domElement.style.cursor = onStand === 'none' ? 'default' : 'pointer'
      return
    }
    const onBoard = boardAction(picked)
    if (onBoard) {
      setBoardHover(onBoard)
      renderer.domElement.style.cursor = onBoard === 'none' ? 'default' : 'pointer'
      return
    }
    setBoardHover(null)
    const node = picked?.node ?? null
    if (node !== hovered) {
      hovered = node
      renderer.domElement.style.cursor = node ? 'pointer' : 'grab'
      onHover?.(node?.userData.action ?? null)
    }
  }
  function onPointerUp(event) {
    if (!down) return
    const moved = Math.hypot(event.clientX - down.x, event.clientY - down.y)
    down = null
    if (moved > 6) return
    const picked = pick(event)
    const onStand = standAction(picked)
    if (onStand) {
      if (onStand !== 'none') onSelect?.(onStand)
      return
    }
    const onBoard = boardAction(picked)
    if (onBoard) {
      if (onBoard.startsWith('tab:')) {
        boardState.tab = onBoard.slice(4)
        redrawBoard()
      } else if (onBoard !== 'none') onSelect?.(onBoard === 'more' ? 'projects-more' : onBoard)
      return
    }
    if (picked) onSelect?.(picked.node.userData.action)
  }
  function onWheel(event) {
    if (focus) return
    event.preventDefault()
    spherical.radius = MathUtils.clamp(spherical.radius + event.deltaY * 0.02, LIMITS.radiusMin, LIMITS.radiusMax)
  }
  const el = renderer.domElement
  el.style.cursor = 'grab'
  el.addEventListener('pointerdown', onPointerDown)
  el.addEventListener('pointermove', onPointerMove)
  el.addEventListener('pointerup', onPointerUp)
  el.addEventListener('pointercancel', () => (down = null))
  el.addEventListener('wheel', onWheel, { passive: false })

  // Animation loop
  let frame = 0
  let last = performance.now()
  const flagPositions = flagGeometry.attributes.position
  function tick(now) {
    frame = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, 0.1)
    last = now
    const time = now / 1000
    // Reduced-motion settings soften the idle movement but keep it, so the park doesn't look frozen
    const motion = reducedMotion ? 0.5 : 1

    const pose = (focus && focusPose(focus)) || homePose()
    if (flight) {
      const progress = Math.min((now - flight.start) / (flight.seconds * 1000), 1)
      const k = flight.ease(progress)
      camPos.lerpVectors(flight.fromPos, pose.pos, k)
      camTarget.lerpVectors(flight.fromTarget, pose.target, k)
      if (progress >= 1) flight = null
    } else {
      // Dragging and zooming at home follow the pointer with a short smoothing
      const ease = 1 - Math.exp(-dt * 6)
      camPos.lerp(pose.pos, ease)
      camTarget.lerp(pose.target, ease)
    }
    camera.position.copy(camPos)
    camera.lookAt(camTarget)

    balloons.forEach((b, i) => {
      b.position.y = b.userData.baseY + Math.sin(time * 0.6 + i) * 0.6 * motion
      b.rotation.y = time * 0.15 * motion + i
    })
    markers.forEach((m, i) => {
      m.position.y = m.userData.baseY + Math.sin(time * 2 + i) * 0.2 * motion
      m.rotation.y = time * motion
    })
    interactives.forEach((g) => {
      const target = g === hovered && !focus ? 1.04 : 1
      const base = g.userData.baseScale ?? (g.userData.baseScale = g.scale.x)
      g.scale.setScalar(MathUtils.lerp(g.scale.x, base * target, 0.15))
    })
    if (motion) {
      for (let i = 0; i < flagPositions.count; i += 1) {
        const x = flagBase[i * 3]
        const y = flagBase[i * 3 + 1]
        // Pinned at the hoist, the ripple grows toward the free end and the cloth sags a little
        const along = x / FLAG.length
        const ripple = Math.sin(x * 2.1 - time * 4.2 + y * 0.5) * 0.24 + Math.sin(x * 4.3 - time * 6.1) * 0.06
        flagPositions.setZ(i, ripple * along)
        flagPositions.setY(i, y - along * along * 0.12 * (1 + Math.sin(time * 1.3) * 0.3))
      }
      flagPositions.needsUpdate = true
      if (fireflies.visible) {
        const arr = fireflyGeometry.attributes.position.array
        fireflyBase.forEach(([x, y, z], i) => {
          arr[i * 3] = x + Math.sin(time * 0.7 + i) * 0.6
          arr[i * 3 + 1] = y + Math.sin(time * 1.3 + i * 2) * 0.3
          arr[i * 3 + 2] = z + Math.cos(time * 0.5 + i) * 0.6
        })
        fireflyGeometry.attributes.position.needsUpdate = true
      }
    }
    renderer.render(scene, camera)
  }
  frame = requestAnimationFrame(tick)

  return {
    setNight,
    setFocus(action) {
      const next = action && focusTargets[action] ? action : null
      if (next !== focus) {
        // Going in or coming back out uses the timing of the object involved
        const timing = focusTargets[next ?? focus]?.screen.flight ?? { seconds: FLIGHT_SECONDS, ease: easeOutCubic }
        flight = { start: performance.now(), fromPos: camPos.clone(), fromTarget: camTarget.clone(), ...timing }
      }
      focus = next
      if (focus !== 'resume' && hintState.hover) {
        hintState.hover = null
        redrawHint()
      }
      const open = focus === 'billboard'
      if (open !== boardState.open) {
        Object.assign(boardState, { open, tab: BOARD_TABS[0], hover: null })
        redrawBoard()
      }
    },
    setBoardTab(tab) {
      if (!BOARD_TABS.includes(tab)) return
      boardState.tab = tab
      redrawBoard()
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      el.removeEventListener('pointerdown', onPointerDown)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', onPointerUp)
      el.removeEventListener('wheel', onWheel)
      scene.traverse((obj) => {
        obj.geometry?.dispose()
        const materials = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : []
        materials.forEach((m) => {
          m.map?.dispose()
          m.dispose()
        })
      })
      daySky.dispose()
      nightSky.dispose()
      renderer.dispose()
      el.remove()
    },
  }
}
