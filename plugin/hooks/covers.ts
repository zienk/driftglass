import type { ThemeId } from '../types'
import { CRYSTAL, FAN, silk } from './art'

const cover = (viewBox: string, defs: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="640" height="280" preserveAspectRatio="xMidYMid slice">` +
  `<defs>${defs}</defs>${body}</svg>`

const obsidian = cover(
  '620 52 1000 437',
  '<radialGradient id="halo"><stop stop-color="#3f7de0" stop-opacity=".55"/><stop offset="1" stop-color="#3f7de0" stop-opacity="0"/></radialGradient>' +
    CRYSTAL.defs +
    FAN.defs,
  '<style>.face{stop-color:#a9caff;stop-opacity:.42}.beam{stop-color:#f2f8ff;stop-opacity:.95}.edge{stroke:#d6e6ff;stroke-opacity:.85}</style>' +
    '<path fill="#0a0d14" d="M600 0H1640V500H600Z"/><circle cx="1290" cy="270" r="420" fill="url(#halo)"/>' +
    FAN.body +
    CRYSTAL.body,
)

const thanAm = cover(
  '0 0 640 280',
  '<radialGradient id="sun"><stop stop-color="#ffc08a"/><stop offset=".3" stop-color="#ef8543" stop-opacity=".85"/><stop offset="1" stop-color="#ef8543" stop-opacity="0"/></radialGradient>',
  '<path fill="#1c120d" d="M0 0H640V280H0Z"/><circle cx="420" cy="128" r="210" fill="url(#sun)"/>' +
    '<g fill="none" stroke="#ffc08a" stroke-width="1.2">' +
    [70, 98, 130, 166, 206, 250]
      .map((r, i) => `<circle cx="420" cy="128" r="${r}" stroke-opacity="${(0.62 - i * 0.09).toFixed(2)}"/>`)
      .join('') +
    '</g><path fill="#2c1b12" d="M0 206C90 170 190 178 300 204S520 238 640 186V280H0Z"/>' +
    '<path fill="#1f130d" d="M0 240C130 212 250 218 380 238S560 252 640 226V280H0Z"/>' +
    '<g fill="#ffbf8e"><circle cx="84" cy="96" r="2.4"/><circle cx="142" cy="148" r="1.6"/><circle cx="206" cy="66" r="1.8"/><circle cx="566" cy="60" r="2"/></g>',
)

const SILKS = [
  { id: 'amber', color: '#ffb36b', from: [40, 10, 120, 60], to: [110, 70, 96, 20] },
  { id: 'rose', color: '#f08cc8', from: [96, 160, 30, 120], to: [30, 90, 150, 84] },
  { id: 'teal', color: '#5fe0c0', from: [196, 110, 230, 150], to: [140, 200, 130, 206] },
  { id: 'blue', color: '#7ea2ff', from: [250, 200, 280, 200], to: [290, 236, 200, 262] },
] as const

const cucQuang = cover(
  '0 0 640 280',
  '<radialGradient id="glow"><stop stop-color="#6d5be0" stop-opacity=".6"/><stop offset="1" stop-color="#6d5be0" stop-opacity="0"/></radialGradient>' +
    SILKS.map(
      ({ id, color }) =>
        `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="640"><stop stop-color="${color}" stop-opacity=".35"/>` +
        `<stop offset=".35" stop-color="${color}"/><stop offset=".6" stop-color="${color}" stop-opacity=".4"/><stop offset="1" stop-color="${color}" stop-opacity=".9"/></linearGradient>`,
    ).join(''),
  '<path fill="#0f1024" d="M0 0H640V280H0Z"/><ellipse cx="430" cy="90" rx="380" ry="220" fill="url(#glow)"/>' +
    SILKS.map(({ id, from, to }) => `<g fill="none" stroke="url(#${id})">${silk(from, to, 13, 0, 640, 1.5)}</g>`).join(''),
)

export const COVERS: Record<ThemeId, string> = { obsidian, 'than-am': thanAm, 'cuc-quang': cucQuang }
