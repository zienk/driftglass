import type { On, StoreSetResult, ThemeSetArgs } from 'claude-code'
import { mock } from 'claude-code/testing'

type Setup = {
  refuses?: (look: ThemeSetArgs) => boolean
  /** The store's file is damaged: Claude Code then rejects each read and each write. */
  isStoreBroken?: boolean
  /** Why no surface shows the panel. */
  unplaced?: string
}

/** What sits beneath the mod in a test: a store, a painter and a pane, each noting its calls. */
export function world(on: On, stored?: unknown, { refuses = () => false, isStoreBroken = false, unplaced }: Setup = {}) {
  const tried: ThemeSetArgs[] = []
  const painted: ThemeSetArgs[] = []
  const opened: string[] = []
  const saved: unknown[] = []
  /** What another session, open beside this one, saves while the mod is saving. */
  const elsewhere: unknown[] = []
  const toasts: string[] = []
  const logs: string[] = []
  const seen = { cleared: 0 }

  if (isStoreBroken) {
    const fail = () => {
      throw new Error('the store cannot be read')
    }
    on('store.get', fail)
    on('store.set', fail)
  } else {
    // Heard above the kit's own store, which alone can answer a versioned read. `store.*`, as the
    // kit takes each event's own name.
    on('store.*', async ($, e, next) => {
      if (!('value' in e)) {
        return next(e)
      }
      const other = elsewhere.pop()

      if (other !== undefined) {
        // The other session's save lands first, so this one finds the store changed.
        const landed = (await next({ ...e, value: other })) as { value: StoreSetResult }

        return { value: { isSet: false, version: landed.value.version } }
      }
      saved.push(e.value)

      return next(e)
    })
    mock.store(on, stored === undefined ? {} : { prefs: stored })
  }
  on('ui.toast', ($, e) => {
    toasts.push(e.text)

    return { value: undefined }
  })
  on('theme.set', ($, e) => {
    tried.push(e)
    if (refuses(e)) {
      throw new Error('this app does not take that')
    }
    painted.push(e)

    return { value: { isDrawn: true, requestId: 'theme' } }
  })
  on('theme.clear', () => {
    seen.cleared += 1

    return { value: { isDrawn: false, reason: 'cleared' } }
  })
  on('ui.log', ($, e) => {
    logs.push(JSON.stringify(e))

    return { value: undefined }
  })
  on('command.register', () => ({ value: { command: 'khuc-xa' } }))
  on('ui.open', ($, e) => {
    opened.push(e.id)

    return { value: unplaced === undefined ? { isPlaced: true } : { isPlaced: false, reason: unplaced } }
  })
  on('session.usage', () => ({
    value: { startedAt: 0, context: { window: 200_000 }, rateLimits: [] },
  }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.measure', (_, e) => ({ changed: e.changed }))

  return { tried, painted, saved, elsewhere, opened, toasts, logs, seen }
}

export const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const
export const VI = { theme: 'obsidian', motion: true, bar: true, lang: 'vi' } as const
