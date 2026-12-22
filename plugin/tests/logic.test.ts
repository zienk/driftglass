import { expect, test } from 'claude-code/testing'

import { levelOf, meters, toUsage } from '../hooks/meter'
import { cleanPrefs, defaultPrefs, parseThemeArg } from '../hooks/prefs'
import { WORDS } from '../hooks/words'

const FRESH = { theme: 'obsidian', motion: true, bar: true, lang: 'en' }

test('a first run speaks the language of the machine', () => {
  expect(defaultPrefs('vi-VN')).toEqual({ ...FRESH, lang: 'vi' })
  expect(defaultPrefs('en-US')).toEqual(FRESH)
  expect(defaultPrefs('')).toEqual(FRESH)
})

test('damaged choices fall back to the defaults', () => {
  for (const raw of [undefined, null, 'x', 7, [], {}, { theme: 'bogus', motion: 'yes', bar: 1, lang: 'fr' }]) {
    expect(cleanPrefs(raw, 'en-US')).toEqual(FRESH)
  }
})

test('each sound choice is kept, even beside a damaged one', () => {
  expect(cleanPrefs({ theme: 'cuc-quang', motion: false, bar: 'no', lang: 'vi' }, 'en-US')).toEqual({
    theme: 'cuc-quang',
    motion: false,
    bar: true,
    lang: 'vi',
  })
  expect(cleanPrefs({ ...FRESH, theme: 'off' }, 'en-US').theme).toBe('off')
})

test('a theme is named in either language, with or without its marks', () => {
  const names: [string, string][] = [
    ['obsidian', 'obsidian'],
    [' Than-Am ', 'than-am'],
    ['than ấm', 'than-am'],
    ['ember', 'than-am'],
    ['Cực Quang', 'cuc-quang'],
    ['aurora', 'cuc-quang'],
    ['off', 'off'],
    ['tắt', 'off'],
  ]

  for (const [typed, id] of names) {
    expect(parseThemeArg(typed), typed).toBe(id)
  }
  expect(parseThemeArg('neon')).toBe(null)
  expect(parseThemeArg('constructor')).toBe(null)
  expect(parseThemeArg('')).toBe(null)
})

test('the level turns at 70 and at 90 percent', () => {
  expect(levelOf(0)).toBe('calm')
  expect(levelOf(69.9)).toBe('calm')
  expect(levelOf(70)).toBe('warn')
  expect(levelOf(89.9)).toBe('warn')
  expect(levelOf(90)).toBe('full')
  expect(levelOf(130)).toBe('full')
})

test('usage keeps the windows it knows and leaves the rest unknown', () => {
  expect(
    toUsage({ percent: 47 }, [
      { kind: 'seven_day', percentUsed: 32.4 },
      { kind: 'five_hour', percentUsed: 18 },
      { kind: 'spend_limit', percentUsed: 99 },
    ]),
  ).toEqual({ context: 47, fiveHour: 18, week: 32.4 })
  expect(toUsage({}, [])).toEqual({ context: null, fiveHour: null, week: null })
})

test('a window with no figure has no meter, never a zero', () => {
  expect(meters({ context: 47, fiveHour: null, week: null }, 'vi')).toEqual([
    { key: 'context', label: 'ngữ cảnh', percent: 47, level: 'calm' },
  ])
  expect(meters({ context: null, fiveHour: null, week: null }, 'en')).toEqual([])
})

test('a meter shows a whole percent inside 0 to 100', () => {
  const [five, week] = meters({ context: null, fiveHour: 104.6, week: 89.6 }, 'en')

  expect(five).toEqual({ key: 'fiveHour', label: '5 hours', percent: 100, level: 'full' })
  // Drawn as 90, so it has to be coloured as 90.
  expect(week).toEqual({ key: 'week', label: 'week', percent: 90, level: 'full' })
})

test('both languages say every line', () => {
  expect(Object.keys(WORDS.vi).sort()).toEqual(Object.keys(WORDS.en).sort())
})
