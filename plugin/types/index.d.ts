export type ThemeId = 'obsidian' | 'than-am' | 'cuc-quang'
export type Lang = 'vi' | 'en'

/** What the person chose. Kept across sessions. */
export type Prefs = { theme: ThemeId | 'off'; motion: boolean; bar: boolean; lang: Lang }

/** Percent used of each window; null where Claude Code has no figure. */
export type Usage = { context: number | null; fiveHour: number | null; week: number | null }

declare module 'claude-code' {
  interface PluginState {
    'khuc-xa': { prefs: Shaped<Prefs>; usage: Shaped<Usage> }
  }
}
