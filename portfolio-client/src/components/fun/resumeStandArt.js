// Canvas drawings for the résumé stand: the key hint under the roof, certificate cards,
// framed documents on the back wall, the poster lightbox and the EXIT sign.
// Colours come from the --color-scene-* tokens through t(), words from the content prop.

function fit(ctx, text, maxWidth, size, weight, family) {
  let px = size
  ctx.font = `${weight} ${px}px ${family}`
  while (px > 10 && ctx.measureText(text).width > maxWidth) {
    px -= 2
    ctx.font = `${weight} ${px}px ${family}`
  }
  return px
}

function wrap(ctx, text, maxWidth, maxLines) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean)
  const lines = []
  let line = ''
  words.forEach((word) => {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else line = next
  })
  if (line) lines.push(line)
  if (lines.length > maxLines) {
    lines.length = maxLines
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/\s+\S*$/, '')}…`
  }
  return lines
}

// The hint panel: "Press keyboard button for" and one entry per key. Returns tap regions.
export function drawStandHint(ctx, w, h, { t, fonts, hint, keys, hover }) {
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = t('stand-sign')
  ctx.globalAlpha = 0.92
  ctx.fillRect(0, 0, w, h)
  ctx.globalAlpha = 1
  ctx.fillStyle = t('kiosk')
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.font = `500 ${Math.round(h * 0.2)}px ${fonts.body}`
  ctx.fillText(hint, w * 0.03, h * 0.28)
  const regions = []
  const gap = w * 0.02
  const slot = (w * 0.94 - gap * (keys.length - 1)) / keys.length
  keys.forEach(([key, label], i) => {
    const x = w * 0.03 + i * (slot + gap)
    const y = h * 0.5
    const rh = h * 0.42
    const active = hover === key.toLowerCase()
    if (active) {
      ctx.fillStyle = t('kiosk')
      ctx.fillRect(x, y, slot, rh)
    }
    ctx.fillStyle = active ? t('stand-sign') : t('kiosk')
    const text = `${key} → ${label}`
    fit(ctx, text, slot * 0.92, Math.round(h * 0.22), 500, fonts.body)
    ctx.fillText(text, x + slot * 0.04, y + rh / 2)
    regions.push({ x, y, w: slot, h: rh, action: `stand:${key.toLowerCase()}` })
  })
  return regions
}

// A small framed certificate for the shelves under the counter
export function drawCertificateCard(ctx, w, h, { t, fonts, title, issuer, accent }) {
  ctx.fillStyle = accent
  ctx.fillRect(0, 0, w, h)
  const m = w * 0.07
  ctx.fillStyle = t('paper')
  ctx.fillRect(m, m, w - m * 2, h - m * 2)
  ctx.strokeStyle = accent
  ctx.lineWidth = w * 0.012
  ctx.strokeRect(m * 1.6, m * 1.6, w - m * 3.2, h - m * 3.2)
  ctx.fillStyle = t('kiosk-ink')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 ${Math.round(h * 0.1)}px ${fonts.heading}`
  const lines = wrap(ctx, title, w * 0.7, 2)
  lines.forEach((line, i) => ctx.fillText(line, w / 2, h * 0.36 + i * h * 0.13))
  ctx.globalAlpha = 0.75
  ctx.font = `500 ${Math.round(h * 0.075)}px ${fonts.body}`
  ctx.fillText(issuer ?? '', w / 2, h * 0.7, w * 0.7)
  ctx.globalAlpha = 1
  ctx.beginPath()
  ctx.arc(w * 0.78, h * 0.78, h * 0.06, 0, Math.PI * 2)
  ctx.fillStyle = accent
  ctx.fill()
}

// A framed document on the back wall, used for each education entry
export function drawWallDocument(ctx, w, h, { t, fonts, title, subtitle }) {
  ctx.fillStyle = t('kiosk')
  ctx.fillRect(0, 0, w, h)
  const m = w * 0.08
  ctx.fillStyle = t('paper')
  ctx.fillRect(m, m, w - m * 2, h - m * 2)
  ctx.beginPath()
  ctx.arc(w / 2, h * 0.2, w * 0.08, 0, Math.PI * 2)
  ctx.fillStyle = t('card')
  ctx.fill()
  ctx.fillStyle = t('kiosk-ink')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 ${Math.round(w * 0.085)}px ${fonts.heading}`
  wrap(ctx, title, w * 0.72, 2).forEach((line, i) => ctx.fillText(line, w / 2, h * 0.38 + i * w * 0.11))
  ctx.font = `500 ${Math.round(w * 0.065)}px ${fonts.body}`
  ctx.globalAlpha = 0.75
  wrap(ctx, subtitle, w * 0.72, 2).forEach((line, i) => ctx.fillText(line, w / 2, h * 0.62 + i * w * 0.09))
  ctx.globalAlpha = 0.35
  for (let i = 0; i < 3; i += 1) ctx.fillRect(w * 0.2, h * (0.76 + i * 0.045), w * 0.6, h * 0.012)
  ctx.globalAlpha = 1
}

// The lit poster beside the stand: initials in a ring, the first name and the headline
export function drawPoster(ctx, w, h, { t, fonts, name, initials, lines }) {
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, t('card'))
  g.addColorStop(1, t('neon-pink'))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = t('paper')
  ctx.lineWidth = w * 0.025
  ctx.beginPath()
  ctx.arc(w / 2, h * 0.32, w * 0.27, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = t('paper')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  fit(ctx, initials, w * 0.4, Math.round(w * 0.26), 800, fonts.heading)
  ctx.fillText(initials, w / 2, h * 0.33)
  fit(ctx, name, w * 0.84, Math.round(w * 0.13), 800, fonts.heading)
  ctx.fillText(name, w / 2, h * 0.62)
  ctx.globalAlpha = 0.9
  lines.slice(0, 3).forEach((line, i) => {
    fit(ctx, line, w * 0.84, Math.round(w * 0.07), 500, fonts.body)
    ctx.fillText(line, w / 2, h * 0.73 + i * w * 0.1)
  })
  ctx.globalAlpha = 1
}

// Vertical EXIT sign, letters stacked like the reference
export function drawExitSign(ctx, w, h, { t, fonts, label }) {
  ctx.fillStyle = t('sign')
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = t('paper')
  ctx.globalAlpha = 0.5
  ctx.lineWidth = w * 0.04
  ctx.strokeRect(w * 0.08, w * 0.08, w * 0.84, h - w * 0.16)
  ctx.globalAlpha = 1
  ctx.fillStyle = t('paper')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const letters = [...label]
  ctx.font = `400 ${Math.round(Math.min(w * 0.7, (h * 0.8) / letters.length))}px ${fonts.heading}`
  letters.forEach((letter, i) => ctx.fillText(letter, w / 2, h * 0.1 + ((i + 0.5) * h * 0.8) / letters.length))
}

// Sign text on the roof band
export function drawRoofSign(ctx, w, h, { t, fonts, title }) {
  ctx.fillStyle = t('stand-sign')
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = t('kiosk-ink')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const px = fit(ctx, title, w * 0.8, Math.round(h * 0.42), 800, fonts.heading)
  ctx.font = `800 ${px}px ${fonts.heading}`
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(px * 0.12)}px`
  ctx.fillText(title, w / 2, h / 2)
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
}

// The Bangladesh flag: a green field with a red disc set slightly toward the hoist.
// Proportions 10:6, disc radius one fifth of the length, centre at 45% of the length.
export function drawBangladeshFlag(ctx, w, h, { t }) {
  ctx.fillStyle = t('flag-green')
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = t('flag-red')
  ctx.beginPath()
  ctx.arc(w * 0.45, h / 2, w * 0.2, 0, Math.PI * 2)
  ctx.fill()
}
