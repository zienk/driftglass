import type { Lang, Prefs, ThemeId } from '../types'

export const THEMES: readonly ThemeId[] = ['obsidian', 'than-am', 'cuc-quang']

/** Every name a person may type, lower case and without marks. */
const NAMES = new Map<string, ThemeId | 'off'>([
  ['obsidian', 'obsidian'],
  ['than-am', 'than-am'],
  ['ember', 'than-am'],
  ['cuc-quang', 'cuc-quang'],
  ['aurora', 'cuc-quang'],
  ['off', 'off'],
  ['tat', 'off'],
])

export function defaultPrefs(locale: string): Prefs {
  const lang: Lang = locale.toLowerCase().startsWith('vi') ? 'vi' : 'en'

  return { theme: 'obsidian', motion: true, bar: true, lang }
}

/** Reads what was stored, by any version, one choice at a time. */
export function cleanPrefs(raw: unknown, locale: string): Prefs {
  const fresh = defaultPrefs(locale)

  if (typeof raw !== 'object' || raw === null) {
    return fresh
  }
  const { theme, motion, bar, lang } = raw as Record<string, unknown>

  return {
    theme: theme === 'off' ? 'off' : (THEMES.find(id => id === theme) ?? fresh.theme),
    motion: typeof motion === 'boolean' ? motion : fresh.motion,
    bar: typeof bar === 'boolean' ? bar : fresh.bar,
    lang: lang === 'vi' || lang === 'en' ? lang : fresh.lang,
  }
}

export function parseThemeArg(args: string): ThemeId | 'off' | null {
  const plain = args
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')

  return NAMES.get(plain) ?? null
}
