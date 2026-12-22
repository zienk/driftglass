import { describe, expect, test } from 'claude-code/testing'

import { COVERS } from '../hooks/covers'
import { LOOKS, PALETTES } from '../hooks/looks'
import { checkColors } from '../hooks/make-colors.js'
import { THEMES } from '../hooks/prefs'
import { SCENES } from '../hooks/scenes'

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map(at => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255

    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [dark = 0, light = 0] = [luminance(a), luminance(b)].sort((x, y) => x - y)

  return (light + 0.05) / (dark + 0.05)
}

for (const id of THEMES) {
  describe(id, () => {
    test('the desktop app paints its colours', () => {
      expect(LOOKS[id].problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
      // The rest of the list is contrast under the design system's own bar, which still paints.
      expect(checkColors(LOOKS[id].colors).filter(line => /paints nothing|not a number/.test(line))).toEqual([])
    })

    for (const mode of ['light', 'dark'] as const) {
      test(`its words are easy to read in ${mode}`, () => {
        const palette = PALETTES[id][mode]
        const surfaces = [palette['surface-0'], palette['surface-1'], palette['surface-2'], palette['surface-3']]

        for (const surface of surfaces) {
          expect(contrast(palette['text-primary'], surface)).toBeGreaterThanOrEqual(7)
        }
        expect(contrast(palette['text-muted'], palette['surface-0'])).toBeGreaterThanOrEqual(4.5)
        expect(contrast(palette['text-muted'], palette['surface-2'])).toBeGreaterThanOrEqual(4.5)
        expect(contrast(palette['text-user'], palette['bg-user'])).toBeGreaterThanOrEqual(7)
      })

      test(`its bubble reaches the app in ${mode}`, () => {
        const inputs = LOOKS[id].colors.inputs?.[mode]

        expect(inputs?.['bg-user-message']).toBe(PALETTES[id][mode]['bg-user'])
        expect(inputs?.['text-user-message']).toBe(PALETTES[id][mode]['text-user'])
      })
    }

    test('its backdrop fits what the app draws', () => {
      for (const svg of [SCENES[id].moving, SCENES[id].still]) {
        expect(svg.length).toBeLessThan(55_000)
        expect(svg).toMatch(/^<svg [^>]*viewBox="[^"]+"[^>]*preserveAspectRatio="xMidYMid slice"/)
        expect(svg).not.toMatch(/<image|<script|<foreignObject|href|<!--|NaN|undefined/)
        expect(svg).toMatch(/prefers-color-scheme: light/)
      }
    })

    test('its backdrop moves only when asked to', () => {
      expect(SCENES[id].moving).toMatch(/animation:/)
      expect(SCENES[id].still).not.toMatch(/animation|@keyframes/)
    })

    test('its cover is a small still picture', () => {
      expect(COVERS[id].length).toBeLessThan(16_000)
      expect(COVERS[id]).not.toMatch(/animation|<image|<script|href|NaN|undefined/)
    })
  })
}

test('no two themes share a backdrop or a cover', () => {
  expect(new Set(THEMES.map(id => SCENES[id].still)).size).toBe(THEMES.length)
  expect(new Set(THEMES.map(id => COVERS[id])).size).toBe(THEMES.length)
})
