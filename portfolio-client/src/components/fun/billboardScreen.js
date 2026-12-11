// Draws the main billboard's screen onto a canvas: "CLICK ME" from afar, and the
// Projects / Skills / Experience menu once the camera has flown up to it.
// Returns the clickable regions in canvas pixels so taps on the screen can be matched.

export const BOARD_TABS = ['Projects', 'Skills', 'Experience']
const TAB_TITLES = { Projects: 'PROJECTS', Skills: 'SKILLS', Experience: 'WORK EXP' }

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = String(text).split(/\s+/).filter(Boolean)
  const lines = []
  let line = ''
  words.forEach((word) => {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width <= maxWidth || !line) line = next
    else {
      lines.push(line)
      line = word
    }
  })
  if (line) lines.push(line)
  if (lines.length > maxLines) {
    lines.length = maxLines
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/\s*\S*$/, '')}…`
  }
  return lines
}

function drawIdle(ctx, w, h, t, fonts, content) {
  ctx.fillStyle = t('screen')
  ctx.fillRect(0, 0, w, h)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.shadowColor = t('neon-pink')
  ctx.shadowBlur = h * 0.05
  ctx.fillStyle = t('neon-pink')
  ctx.font = `800 ${Math.round(h * 0.27)}px ${fonts.heading}`
  ctx.fillText(content.billboardTitle, w / 2, h * 0.52)
  ctx.shadowColor = t('neon-green')
  ctx.fillStyle = t('neon-green')
  ctx.font = `700 ${Math.round(h * 0.085)}px ${fonts.heading}`
  ctx.fillText(content.billboardSubtitle, w / 2, h * 0.72)
  ctx.shadowBlur = 0
  return []
}

function drawTitle(ctx, w, h, t, fonts, text) {
  const x = w * 0.06
  const y = h * 0.2
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `800 ${Math.round(h * 0.1)}px ${fonts.heading}`
  const shift = Math.max(2, Math.round(h * 0.004))
  ctx.fillStyle = t('neon-pink')
  ctx.fillText(text, x + shift, y)
  ctx.fillStyle = t('water-light')
  ctx.fillText(text, x - shift, y)
  ctx.fillStyle = t('paper')
  ctx.fillText(text, x, y)
}

function drawTabs(ctx, w, h, t, fonts, tab, hover, regions) {
  const x = w * 0.905
  let y = h * 0.12
  const size = Math.round(h * 0.055)
  ctx.font = `700 ${size}px ${fonts.heading}`
  BOARD_TABS.forEach((name) => {
    const length = ctx.measureText(name).width
    const action = `tab:${name}`
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(Math.PI / 2)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = name === tab ? t('tab-active') : hover === action ? t('neon-green') : t('paper')
    ctx.fillText(name, 0, 0)
    ctx.restore()
    regions.push({ x: x - size * 0.75, y: y - size * 0.2, w: size * 1.5, h: length + size * 0.4, action })
    y += length + size * 1.1
  })
}

function drawTile(ctx, rect, t, fonts, label, hovered) {
  const { x, y, w, h } = rect
  const radius = h * 0.06
  const g = ctx.createLinearGradient(x, y, x + w, y + h)
  g.addColorStop(0, t('tile-from'))
  g.addColorStop(1, t('tile-to'))
  roundRect(ctx, x, y, w, h, radius)
  ctx.fillStyle = g
  ctx.fill()
  if (hovered) {
    ctx.lineWidth = Math.max(3, h * 0.025)
    ctx.strokeStyle = t('neon-pink')
    ctx.stroke()
  }
  ctx.fillStyle = t('paper')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const size = Math.round(h * 0.13)
  ctx.font = `700 ${size}px ${fonts.body}`
  const lines = wrapLines(ctx, label, w * 0.86, 3)
  const lineHeight = size * 1.25
  lines.forEach((line, i) => ctx.fillText(line, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * lineHeight))
}

function gridRects(w, h, count) {
  const left = w * 0.06
  const right = w * 0.8
  const top = h * 0.27
  const bottom = h * 0.9
  const gap = w * 0.03
  const cols = 3
  const rows = Math.ceil(count / cols)
  const tileW = (right - left - gap * (cols - 1)) / cols
  const tileH = Math.min((bottom - top - gap * (rows - 1)) / rows, tileW * 0.72)
  return Array.from({ length: count }, (_, i) => ({
    x: left + (i % cols) * (tileW + gap),
    y: top + Math.floor(i / cols) * (tileH + gap),
    w: tileW,
    h: tileH,
  }))
}

function drawProjects(ctx, w, h, t, fonts, board, hover, regions) {
  const shown = board.projects.slice(0, 5)
  const rects = gridRects(w, h, shown.length + 1)
  shown.forEach((project, i) => {
    const action = `project:${i}`
    drawTile(ctx, rects[i], t, fonts, project.title, hover === action)
    regions.push({ ...rects[i], action })
  })
  const moreRect = rects[shown.length]
  drawTile(ctx, moreRect, t, fonts, board.moreLabel, hover === 'more')
  regions.push({ ...moreRect, action: 'more' })
}

function drawSkills(ctx, w, h, t, fonts, board) {
  const left = w * 0.06
  const right = w * 0.82
  let x = left
  let y = h * 0.28
  const size = Math.round(h * 0.045)
  const padX = size * 0.7
  const chipH = size * 1.9
  ctx.font = `600 ${size}px ${fonts.body}`
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  for (const name of board.skills) {
    const chipW = ctx.measureText(name).width + padX * 2
    if (x + chipW > right) {
      x = left
      y += chipH + size * 0.6
    }
    if (y + chipH > h * 0.94) break
    const g = ctx.createLinearGradient(x, y, x + chipW, y + chipH)
    g.addColorStop(0, t('tile-from'))
    g.addColorStop(1, t('tile-to'))
    roundRect(ctx, x, y, chipW, chipH, chipH * 0.3)
    ctx.fillStyle = g
    ctx.fill()
    ctx.fillStyle = t('paper')
    ctx.fillText(name, x + chipW / 2, y + chipH / 2)
    x += chipW + size * 0.6
  }
}

function drawExperience(ctx, w, h, t, fonts, board) {
  const left = w * 0.08
  const maxWidth = w * 0.72
  let y = h * 0.32
  const size = Math.round(h * 0.05)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.strokeStyle = t('paper')
  ctx.globalAlpha = 0.5
  ctx.lineWidth = Math.max(2, size * 0.06)
  ctx.beginPath()
  ctx.moveTo(left - size * 0.6, y - size)
  ctx.lineTo(left - size * 0.6, h * 0.9)
  ctx.stroke()
  ctx.globalAlpha = 1
  for (const item of board.experience.slice(0, 5)) {
    if (y > h * 0.9) break
    ctx.fillStyle = t('paper')
    ctx.beginPath()
    ctx.arc(left - size * 0.6, y - size * 0.35, size * 0.16, 0, Math.PI * 2)
    ctx.fill()
    ctx.font = `700 ${size}px ${fonts.heading}`
    ctx.fillStyle = t('water-light')
    const org = wrapLines(ctx, item.organization, maxWidth * 0.62, 1)[0] ?? ''
    ctx.fillText(org, left, y)
    const orgWidth = ctx.measureText(org).width
    if (item.dates) {
      ctx.font = `600 ${Math.round(size * 0.7)}px ${fonts.body}`
      ctx.fillStyle = t('neon-pink')
      ctx.fillText(`( ${item.dates} )`, left + orgWidth + size * 0.5, y)
    }
    if (item.role) {
      ctx.font = `500 ${Math.round(size * 0.72)}px ${fonts.body}`
      ctx.fillStyle = t('paper')
      ctx.fillText(wrapLines(ctx, item.role, maxWidth, 1)[0] ?? '', left, y + size * 0.95)
    }
    y += size * 2.6
  }
}

export function drawBoardScreen(ctx, w, h, { t, fonts, content, open, tab, hover }) {
  ctx.clearRect(0, 0, w, h)
  if (!open) return drawIdle(ctx, w, h, t, fonts, content)
  const board = content.board
  const regions = []
  ctx.fillStyle = t('board-bg')
  ctx.fillRect(0, 0, w, h)
  drawTitle(ctx, w, h, t, fonts, TAB_TITLES[tab])
  if (tab === 'Projects') drawProjects(ctx, w, h, t, fonts, board, hover, regions)
  if (tab === 'Skills') drawSkills(ctx, w, h, t, fonts, board)
  if (tab === 'Experience') drawExperience(ctx, w, h, t, fonts, board)
  drawTabs(ctx, w, h, t, fonts, tab, hover, regions)
  return regions
}
