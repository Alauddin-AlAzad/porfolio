import { CanvasTexture, SRGBColorSpace } from 'three'

const KEYS = [
  'sky-top', 'sky-mid', 'sky-bottom', 'ground', 'grass', 'grass-dark', 'path', 'water', 'water-edge',
  'leaf', 'leaf-dark', 'trunk', 'wood', 'metal', 'lamp', 'screen', 'neon', 'neon-alt', 'paper', 'ink',
  'lily', 'lotus', 'balloon-1', 'balloon-2', 'balloon-3', 'balloon-4', 'balloon-5', 'basket', 'sign',
  'sign-text', 'name', 'name-shadow',
]

export function readSceneColors() {
  const style = getComputedStyle(document.documentElement)
  return Object.fromEntries(
    KEYS.map((key) => [key.replace(/-(\w)/g, (_, c) => c.toUpperCase()), style.getPropertyValue(`--fun3d-${key}`).trim()]),
  )
}

/** Draws text lines onto a canvas and returns it as a texture. */
export function makeTextTexture({ width, height, background, lines, align = 'center', padding = 0 }) {
  const scale = 2
  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)
  if (background) {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, width, height)
  }
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  const x = align === 'center' ? width / 2 : align === 'left' ? padding : width - padding
  const maxWidth = width - padding * 2
  for (const line of lines) {
    let size = Number(line.font.match(/(\d+)px/)[1])
    ctx.font = line.font
    while (ctx.measureText(line.text).width > maxWidth && size > 10) {
      size -= 2
      ctx.font = line.font.replace(/\d+px/, `${size}px`)
    }
    if (line.glow) {
      ctx.shadowColor = line.glow
      ctx.shadowBlur = 18
    } else {
      ctx.shadowBlur = 0
    }
    if (line.shadow) {
      ctx.fillStyle = line.shadow
      ctx.fillText(line.text, x + 3, line.y + 4)
    }
    ctx.fillStyle = line.color
    ctx.fillText(line.text, x, line.y)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** Small seeded random so the trees land in the same place every visit. */
export function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}
