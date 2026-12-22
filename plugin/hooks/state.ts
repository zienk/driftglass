import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Prefs, Usage } from '../types'
import { defaultPrefs } from './prefs'

export const NO_USAGE: Usage = { context: null, fiveHour: null, week: null }

/** The language the machine is set to, or nothing where it does not say. */
export function machineLocale(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale
  } catch {
    return ''
  }
}

// Claude Code reads which values a mod keeps from its source, so each atom is used in this file alone.
// Change a tag when that value's fields change: it declines what an older version left.
const prefsAtom = atom({ plugin: 'khuc-xa', key: 'prefs' } as const, defaultPrefs(machineLocale()), {
  shape: 'prefs-1',
})
const usageAtom = atom({ plugin: 'khuc-xa', key: 'usage' } as const, NO_USAGE, { shape: 'usage-1' })

export async function readPrefs($: EngineInterface): Promise<Prefs> {
  return read($, prefsAtom)
}

export async function writePrefs($: EngineInterface, to: (now: Prefs) => Prefs): Promise<Prefs> {
  await update($, prefsAtom, to)

  return read($, prefsAtom)
}

export async function readUsage($: EngineInterface): Promise<Usage> {
  return read($, usageAtom)
}

export async function writeUsage($: EngineInterface, usage: Usage): Promise<void> {
  await update($, usageAtom, () => usage)
}
