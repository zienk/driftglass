import type { ThemeId } from '../types'
import { CRYSTAL, FAN, silk } from './art'

/** Paint for each mode, the way it moves, and the drawing itself. */
type Scene = { dark: string; light: string; motion: string; body: string }

function draw({ dark, light, motion, body }: Scene): { moving: string; still: string } {
  const page = (css: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">` +
    `<style>${dark}@media (prefers-color-scheme: light){${light}}${css}</style>${body}</svg>`

  return { moving: page(motion), still: page('') }
}

const sway = (name: string, from: string, to: string) =>
  `@keyframes ${name}{from{transform:${from}}to{transform:${to}}}`
const drift = (selector: string, name: string, seconds: number, delay = 0) =>
  `${selector}{animation:${name} ${seconds}s ease-in-out ${-delay}s infinite alternate}`

// A crystal high on the right splits one beam into a fan that sways like breath.
const obsidian = draw({
  dark:
    '.b0{stop-color:#07090d}.b1{stop-color:#10151f}.halo{stop-color:#3f7de0;stop-opacity:.34}' +
    '.edge{stroke:#bcd6ff;stroke-opacity:.5}.face{stop-color:#9cc2ff;stop-opacity:.24}.beam{stop-color:#eaf3ff;stop-opacity:.62}' +
    '.fan{opacity:.5}',
  light:
    '.b0{stop-color:#e3ebf8}.b1{stop-color:#f5f8fe}.halo{stop-color:#8db8ff;stop-opacity:.5}' +
    '.edge{stroke:#4f7fd0;stroke-opacity:.45}.face{stop-color:#ffffff;stop-opacity:.7}.beam{stop-color:#ffffff;stop-opacity:.95}' +
    '.fan{opacity:.42}',
  motion:
    '.fan,.crystal,.halo-disc{transform-box:view-box}.fan{transform-origin:1216px 300px}.crystal{transform-origin:1290px 280px}' +
    sway('fan', 'rotate(-1.6deg)', 'rotate(2.2deg)') +
    sway('crystal', 'translateY(-7px)', 'translateY(9px)') +
    sway('halo', 'translate(-46px,-14px)', 'translate(38px,26px)') +
    drift('.fan', 'fan', 46, 20) +
    drift('.crystal', 'crystal', 34, 11) +
    drift('.halo-disc', 'halo', 70, 30),
  body:
    '<defs>' +
    '<linearGradient id="base" x1="0" y1="1" x2="1" y2="0"><stop class="b0"/><stop class="b1" offset="1"/></linearGradient>' +
    '<radialGradient id="halo"><stop class="halo"/><stop class="halo" offset="1" style="stop-opacity:0"/></radialGradient>' +
    CRYSTAL.defs +
    FAN.defs +
    '</defs>' +
    '<rect width="1600" height="1000" fill="url(#base)"/>' +
    '<circle class="halo-disc" cx="1270" cy="260" r="640" fill="url(#halo)"/>' +
    `<g class="fan">${FAN.body}</g><g class="crystal">${CRYSTAL.body}</g>`,
})

const RINGS = [150, 214, 286, 366, 454, 550, 654]
  .map((r, i) => `<circle class="ring" cx="1310" cy="250" r="${r}" stroke-opacity="${(0.34 - i * 0.043).toFixed(3)}"/>`)
  .join('')
const EMBERS = [
  [96, 640, 3.2],
  [168, 420, 2.2],
  [232, 742, 2.6],
  [318, 560, 1.8],
  [404, 300, 2],
  [1118, 700, 2.4],
  [1206, 560, 3],
  [1288, 776, 2],
  [1372, 640, 3.4],
  [1450, 480, 2.2],
  [1522, 716, 2.8],
  [1560, 380, 1.8],
]
  .map(([x, y, r], i) => `<circle class="ember e${i % 4}" cx="${x}" cy="${y}" r="${r}"/>`)
  .join('')

// A low sun in kiln rings, hills beneath, and a few sparks going up.
const thanAm = draw({
  dark:
    '.b0{stop-color:#120d0a}.b1{stop-color:#221610}.sun{stop-color:#f08a45}.s0{stop-opacity:.74}.s1{stop-opacity:.2}' +
    '.ring{stroke:#f3a36a}.ember{fill:#ffb27a;opacity:.62}.h0{fill:#1f1510}.h1{fill:#1a110d}.h2{fill:#140d0a}',
  light:
    '.b0{stop-color:#efe4d2}.b1{stop-color:#fbf4e8}.sun{stop-color:#ee9a5c}.s0{stop-opacity:.66}.s1{stop-opacity:.2}' +
    '.ring{stroke:#c9713a}.ember{fill:#d2783f;opacity:.4}.h0{fill:#ecdcc5}.h1{fill:#e7d4ba}.h2{fill:#e0cab0}',
  motion:
    '.sun-disc{transform-box:fill-box;transform-origin:center}' +
    sway('sun', 'scale(.95)', 'scale(1.06)') +
    sway('ring', 'translateY(-8px)', 'translateY(12px)') +
    sway('hill-a', 'translateX(-46px)', 'translateX(46px)') +
    sway('hill-b', 'translateX(58px)', 'translateX(-58px)') +
    '@keyframes ember{0%{transform:translateY(70px);opacity:0}30%{opacity:.7}100%{transform:translateY(-190px);opacity:0}}' +
    drift('.sun-disc', 'sun', 38, 12) +
    drift('.rings', 'ring', 52, 18) +
    drift('.h0,.h2', 'hill-a', 84, 40) +
    drift('.h1', 'hill-b', 96, 30) +
    [0, 1, 2, 3].map(i => `.e${i}{animation:ember ${24 + i * 5}s linear -${3 + i * 8}s infinite}`).join(''),
  body:
    '<defs>' +
    '<linearGradient id="base" x1="0" y1="1" x2="1" y2="0"><stop class="b0"/><stop class="b1" offset="1"/></linearGradient>' +
    '<radialGradient id="sun"><stop class="sun s0"/><stop class="sun s1" offset=".34"/><stop class="sun" offset="1" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    '<rect width="1600" height="1000" fill="url(#base)"/>' +
    '<circle class="sun-disc" cx="1310" cy="250" r="620" fill="url(#sun)"/>' +
    `<g class="rings" fill="none" stroke-width="1.4">${RINGS}</g>` +
    '<path class="h0" d="M-120 800C160 700 380 720 620 780S1120 880 1400 770S1660 700 1740 720V1120H-120Z"/>' +
    '<path class="h1" d="M-120 872C120 830 360 800 640 860S1180 930 1420 858S1660 820 1740 840V1120H-120Z"/>' +
    '<path class="h2" d="M-120 940C180 900 460 906 760 940S1300 970 1740 910V1120H-120Z"/>' +
    EMBERS,
})

const RIBBONS = [
  { id: 'amber', from: [130, 40, 330, 150], to: [330, 210, 300, 60], lines: 16 },
  { id: 'rose', from: [250, 420, 90, 300], to: [90, 240, 380, 210], lines: 18 },
  { id: 'teal', from: [560, 330, 640, 430], to: [420, 560, 390, 560], lines: 16 },
  { id: 'blue', from: [760, 640, 800, 610], to: [900, 700, 640, 780], lines: 16 },
] as const

// Four silks of light, each woven from thin threads that slide past each other.
const cucQuang = draw({
  dark:
    '.b0{stop-color:#090b17}.b1{stop-color:#161534}.glow{stop-color:#6d5be0;stop-opacity:.4}.silk{opacity:.62}' +
    '.amber{stop-color:#ffb36b}.rose{stop-color:#f08cc8}.teal{stop-color:#5fe0c0}.blue{stop-color:#7ea2ff}',
  light:
    '.b0{stop-color:#e8e4f6}.b1{stop-color:#f8f5fe}.glow{stop-color:#c5b6ff;stop-opacity:.6}.silk{opacity:.6}' +
    '.amber{stop-color:#e98a3c}.rose{stop-color:#d862a6}.teal{stop-color:#28a98b}.blue{stop-color:#5a7be8}',
  motion:
    sway('silk-a', 'translate(-70px,-16px)', 'translate(64px,22px)') +
    sway('silk-b', 'translate(76px,20px)', 'translate(-60px,-24px)') +
    drift('.k0,.k2', 'silk-a', 58, 26) +
    drift('.k1,.k3', 'silk-b', 74, 33),
  body:
    '<defs>' +
    '<linearGradient id="base" x1="0" y1="1" x2="1" y2="0"><stop class="b0"/><stop class="b1" offset="1"/></linearGradient>' +
    '<radialGradient id="glow"><stop class="glow"/><stop class="glow" offset="1" style="stop-opacity:0"/></radialGradient>' +
    RIBBONS.map(
      ({ id }) =>
        `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="-200" x2="1800"><stop class="${id}" stop-opacity="0"/>` +
        `<stop class="${id}" offset=".3" stop-opacity=".85"/><stop class="${id}" offset=".55" stop-opacity=".3"/>` +
        `<stop class="${id}" offset=".8" stop-opacity=".9"/><stop class="${id}" offset="1" stop-opacity="0"/></linearGradient>`,
    ).join('') +
    '</defs>' +
    '<rect width="1600" height="1000" fill="url(#base)"/>' +
    '<ellipse cx="1180" cy="200" rx="900" ry="560" fill="url(#glow)"/>' +
    RIBBONS.map(
      ({ id, from, to, lines }, i) =>
        `<g class="silk k${i}" fill="none" stroke="url(#${id})">${silk(from, to, lines, -200, 1800, 2.2)}</g>`,
    ).join(''),
})

export const SCENES: Record<ThemeId, { moving: string; still: string }> = {
  obsidian,
  'than-am': thanAm,
  'cuc-quang': cucQuang,
}
