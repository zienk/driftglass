import type { ThemeColors, ThemeStyle } from 'claude-code'

import type { ThemeId } from '../types'
import { makeColors } from './make-colors.js'

type Hex = `#${string}`
type Shade = Record<
  | 'surface-0'
  | 'surface-1'
  | 'surface-2'
  | 'surface-3'
  | 'text-primary'
  | 'text-secondary'
  | 'text-muted'
  | 'bg-user'
  | 'text-user',
  Hex
>
type Palette = {
  light: Shade
  dark: Shade
  roles: Record<'accent' | 'danger' | 'success' | 'warning' | 'pro', Hex>
}

export const PALETTES: Record<ThemeId, Palette> = {
  // Cold black glass by night, clear crystal by day.
  obsidian: {
    roles: { accent: '#4a8df8', danger: '#e2506a', success: '#2cb08a', warning: '#d9982b', pro: '#8b7bf4' },
    dark: {
      'surface-0': '#0c0e13',
      'surface-1': '#12151c',
      'surface-2': '#171b24',
      'surface-3': '#1b202a',
      'text-primary': '#eef3fb',
      'text-secondary': '#c0cada',
      'text-muted': '#93a1b7',
      'bg-user': '#1a2436',
      'text-user': '#e9f1ff',
    },
    light: {
      'surface-0': '#e8eef8',
      'surface-1': '#f2f6fc',
      'surface-2': '#fbfcff',
      'surface-3': '#fbfcff',
      'text-primary': '#0f1a2e',
      'text-secondary': '#374760',
      'text-muted': '#52617b',
      'bg-user': '#d8e5fb',
      'text-user': '#10213f',
    },
  },
  // Charcoal with a fire behind it by night, cream paper by day.
  'than-am': {
    roles: { accent: '#d8743c', danger: '#c9443a', success: '#6c9843', warning: '#cf972b', pro: '#a86598' },
    dark: {
      'surface-0': '#15100d',
      'surface-1': '#1d1713',
      'surface-2': '#241d17',
      'surface-3': '#29211a',
      'text-primary': '#f7eee2',
      'text-secondary': '#d8c9b7',
      'text-muted': '#ae9c86',
      'bg-user': '#3a2719',
      'text-user': '#fdf1e3',
    },
    light: {
      'surface-0': '#f0e7d8',
      'surface-1': '#f7f0e4',
      'surface-2': '#fdf8ef',
      'surface-3': '#fdf8ef',
      'text-primary': '#2a1f17',
      'text-secondary': '#564433',
      'text-muted': '#6a5743',
      'bg-user': '#f3d9c0',
      'text-user': '#3a2212',
    },
  },
  // Night sky under the lights, or the same silk by daylight.
  'cuc-quang': {
    roles: { accent: '#8668ee', danger: '#df5179', success: '#2aa888', warning: '#d6912c', pro: '#dd74ac' },
    dark: {
      'surface-0': '#0d0f1d',
      'surface-1': '#141729',
      'surface-2': '#1a1e34',
      'surface-3': '#1e223a',
      'text-primary': '#f0f1fc',
      'text-secondary': '#c8cbe8',
      'text-muted': '#9da2c9',
      'bg-user': '#2a2450',
      'text-user': '#f2eeff',
    },
    light: {
      'surface-0': '#ebe8f6',
      'surface-1': '#f4f2fb',
      'surface-2': '#fdfcff',
      'surface-3': '#fdfcff',
      'text-primary': '#1d1933',
      'text-secondary': '#463f64',
      'text-muted': '#5d567d',
      'bg-user': '#ddd4fa',
      'text-user': '#241a4a',
    },
  },
}

/** A bubble of smoked glass for the person, a thin quiet line for each tool. */
const STYLE: ThemeStyle = {
  Heading: { fontWeight: 'semibold', letterSpacing: -0.2 },
  UserMessage: {
    backgroundColor: 'bg-user-message',
    color: 'text-user-message',
    borderColor: 'border-strong',
    borderWidth: 1,
    radius: [18, 18, 6, 18],
    paddingX: 16,
    paddingY: 10,
    shadow: { y: 4, blur: 14, color: '#0000002e' },
  },
  ToolUse: {
    backgroundColor: 'surface-1',
    color: 'text-secondary',
    borderColor: 'border',
    borderWidth: 1,
    radius: 10,
    paddingX: 10,
    paddingY: 2,
  },
}

function anchorsOf({ 'bg-user': _bg, 'text-user': _text, ...anchors }: Shade) {
  return { gray: { anchors } }
}

function lookOf(label: string, palette: Palette) {
  const { theme, problems } = makeColors({
    label,
    roles: palette.roles,
    light: anchorsOf(palette.light),
    dark: anchorsOf(palette.dark),
  })
  const bubble = (mode: 'light' | 'dark') => ({
    ...theme.inputs?.[mode],
    'bg-user-message': palette[mode]['bg-user'],
    'text-user-message': palette[mode]['text-user'],
  })
  const colors: ThemeColors = { ...theme, inputs: { light: bubble('light'), dark: bubble('dark') } }

  return { colors, problems, style: STYLE }
}

export const LOOKS: Record<ThemeId, { colors: ThemeColors; problems: string[]; style: ThemeStyle }> = {
  obsidian: lookOf('Khúc Xạ Obsidian', PALETTES.obsidian),
  'than-am': lookOf('Khúc Xạ Than Ấm', PALETTES['than-am']),
  'cuc-quang': lookOf('Khúc Xạ Cực Quang', PALETTES['cuc-quang']),
}
