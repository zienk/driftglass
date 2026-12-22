import type { Lang, Usage } from '../types'
import { WORDS } from './words'

export type Level = 'calm' | 'warn' | 'full'
export type Meter = { key: keyof Usage; label: string; percent: number; level: Level }

const ORDER: readonly (keyof Usage)[] = ['context', 'fiveHour', 'week']

export function toUsage(
  context: { percent?: number },
  rateLimits: readonly { kind: string; percentUsed: number }[],
): Usage {
  const used = (kind: string) => rateLimits.find(limit => limit.kind === kind)?.percentUsed ?? null

  return { context: context.percent ?? null, fiveHour: used('five_hour'), week: used('seven_day') }
}

export function levelOf(percent: number): Level {
  if (percent >= 90) {
    return 'full'
  }

  return percent >= 70 ? 'warn' : 'calm'
}

export function meters(usage: Usage, lang: Lang): Meter[] {
  return ORDER.flatMap(key => {
    const raw = usage[key]

    if (raw === null) {
      return []
    }
    const percent = Math.min(100, Math.max(0, Math.round(raw)))

    return [{ key, label: WORDS[lang].meters[key], percent, level: levelOf(percent) }]
  })
}
