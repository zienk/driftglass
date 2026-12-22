import type { EngineInterface, ThemeResult, ThemeSetArgs } from 'claude-code'

import type { Prefs, ThemeId } from '../types'
import { LOOKS } from './looks'
import { cleanPrefs, defaultPrefs } from './prefs'
import { machineLocale, readPrefs, writePrefs } from './state'
import { WORDS } from './words'

const STORED = 'prefs'
const GLASS = { blur: 18, opacity: 0.66 }

/** Brings back what was chosen in an earlier session, or the defaults where it cannot be read. */
export async function loadPrefs($: EngineInterface): Promise<Prefs> {
  let prefs = defaultPrefs(machineLocale())

  try {
    prefs = cleanPrefs(await $.store.get(STORED), machineLocale())
  } catch (error) {
    $.ui.log(`khuc-xa: ${String(error)}`)
  }

  return writePrefs($, () => prefs)
}

/**
 * Changes one choice, here and for later sessions. Sessions share what is stored, so only this
 * choice is written into it: the rest may have been changed by a session open beside this one.
 */
export async function change<K extends keyof Prefs>(
  $: EngineInterface,
  key: K,
  to: (now: Prefs[K]) => Prefs[K],
): Promise<void> {
  const { lang } = await writePrefs($, prefs => ({ ...prefs, [key]: to(prefs[key]) }))

  try {
    for (let isSaved = false; !isSaved; ) {
      const { value, version } = await $.store.get(STORED, { isVersioned: true })
      const prefs = { ...cleanPrefs(value, machineLocale()), [key]: (await readPrefs($))[key] }
      isSaved = (await $.store.set(STORED, prefs, { ifVersion: version })).isSet
    }
  } catch (error) {
    // The change still holds in this session.
    $.ui.log(`khuc-xa: ${String(error)}`)
    $.ui.toast(WORDS[lang].notSaved)
  }
}

/** Puts a theme on. An app that refuses the row styles still gets the colours and the backdrop. */
export async function paint($: EngineInterface, theme: ThemeId): Promise<ThemeResult> {
  const { colors, style } = LOOKS[theme]
  const look: ThemeSetArgs = { colors, backdrop: { scene: theme, glass: GLASS } }

  try {
    return await $.theme.set({ ...look, style })
  } catch (error) {
    $.ui.log(`khuc-xa: ${String(error)}`)

    return $.theme.set(look)
  }
}

/** What a person's pick does, from the panel or the command. */
export async function pick($: EngineInterface, theme: ThemeId | 'off'): Promise<ThemeResult> {
  await change($, 'theme', () => theme)

  return theme === 'off' ? $.theme.clear() : paint($, theme)
}
