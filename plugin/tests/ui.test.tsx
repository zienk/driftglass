import { expect, test } from 'claude-code/testing'

import { COVERS } from '../hooks/covers'
import { START, VI, world } from './world'

const PANEL = {
  plugin: 'khuc-xa',
  component: 'Pane',
  requestId: 'khuc-xa',
  props: {
    title: 'Khúc Xạ',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

const BAND = {
  plugin: 'khuc-xa',
  component: 'AbovePrompt',
  requestId: 'khuc-xa',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 6,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 6 },
    view: {},
  },
} as const

const SURFACES = ['terminal', 'desktop', 'vscode', 'mobile'] as const

for (const surface of SURFACES) {
  test(`on ${surface} a press puts a theme on and marks it as the one in use`, async ($, on) => {
    const { painted, saved } = world(on, VI)
    await $.session.start(START)
    const ui = await $.ui.mount({ ...PANEL, surface })

    expect((await ui.find({ key: 'obsidian' }))?.props.label).toBe('Obsidian, Đang dùng')
    expect((await ui.find({ key: 'cuc-quang' }))?.props.label).toBe('Cực Quang')

    await ui.press({ key: 'cuc-quang' })

    expect(painted.at(-1)?.backdrop).toMatchObject({ scene: 'cuc-quang' })
    expect(saved.at(-1)).toEqual({ ...VI, theme: 'cuc-quang' })
    expect((await ui.find({ key: 'obsidian' }))?.props.label).toBe('Obsidian')
    expect((await ui.find({ key: 'cuc-quang' }))?.props.label).toBe('Cực Quang, Đang dùng')
    await ui.unmount()
  })
}

test('the desktop panel shows three covers, the terminal none', async ($, on) => {
  world(on, VI)
  await $.session.start(START)
  const desktop = await $.ui.mount({ ...PANEL, surface: 'desktop' })

  expect((await desktop.findAll({ type: 'Svg' })).map(one => one.props.source)).toEqual(Object.values(COVERS))
  await desktop.unmount()

  const terminal = await $.ui.mount({ ...PANEL, surface: 'terminal' })

  expect(await terminal.find({ type: 'Text', text: /chỉ hiện trong app/ })).toBeDefined()
  await terminal.unmount()
})

test('each switch flips, says so and is remembered', async ($, on) => {
  const { saved } = world(on, VI)
  await $.session.start(START)
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  const label = async (key: string) => (await ui.find({ key }))?.props.label

  expect(await label('motion')).toBe('Đang bật')
  await ui.press({ key: 'motion' })
  expect(await label('motion')).toBe('Đang tắt')
  expect(saved.at(-1)).toEqual({ ...VI, motion: false })

  await ui.press({ key: 'bar' })
  expect(await label('bar')).toBe('Đang tắt')
  expect(saved.at(-1)).toEqual({ ...VI, motion: false, bar: false })

  await ui.press({ key: 'lang' })
  expect(await label('lang')).toBe('English')
  expect(await label('bar')).toBe('Off')
  expect(saved.at(-1)).toEqual({ ...VI, motion: false, bar: false, lang: 'en' })
  await ui.unmount()
})

test('a switch leaves alone the theme another session just saved', async ($, on) => {
  const { saved, elsewhere } = world(on, VI)
  await $.session.start(START)
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })

  elsewhere.push({ ...VI, theme: 'than-am' })
  await ui.press({ key: 'motion' })

  expect(saved.at(-1)).toEqual({ ...VI, theme: 'than-am', motion: false })
  await ui.unmount()
})

test('two quick presses on a switch are two, and each switch keeps its own', async ($, on) => {
  const { saved } = world(on, VI)
  await $.session.start(START)
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })

  await Promise.all([ui.press({ key: 'motion' }), ui.press({ key: 'motion' })])
  expect((await ui.find({ key: 'motion' }))?.props.label).toBe('Đang bật')
  expect(saved.at(-1)).toEqual(VI)

  await Promise.all([ui.press({ key: 'motion' }), ui.press({ key: 'bar' })])
  expect(saved.at(-1)).toEqual({ ...VI, motion: false, bar: false })
  await ui.unmount()
})

test('the panel gives the app its own look back', async ($, on) => {
  const { seen, saved } = world(on, VI)
  await $.session.start(START)
  const ui = await $.ui.mount({ ...PANEL, surface: 'desktop' })

  await ui.press({ key: 'off' })

  expect(seen.cleared).toBe(1)
  expect(saved.at(-1)).toEqual({ ...VI, theme: 'off' })
  expect((await ui.find({ key: 'off' }))?.props.label).toBe('Đang dùng')
  await ui.unmount()
})

const MEASURED = {
  context: { window: 200_000, tokens: 94_000, percent: 47 },
  rateLimits: [
    { kind: 'five_hour', percentUsed: 18 },
    { kind: 'seven_day', percentUsed: 92 },
  ],
  changed: ['context', 'rateLimits'],
} as const

for (const surface of SURFACES) {
  test(`on ${surface} the row above the prompt follows the figures`, async ($, on) => {
    world(on, VI)
    await $.session.start(START)
    const ui = await $.ui.mount({ ...BAND, surface })

    expect(await ui.find({ type: 'Text', text: /%/ })).toBeUndefined()

    await $.session.measure({ ...MEASURED, rateLimits: [...MEASURED.rateLimits], changed: [...MEASURED.changed] })

    const shown = (await ui.findAll({ type: 'Text', text: /%$/ })).map(one => one.text)
    expect(shown).toEqual(['47%', '18%', '92%'])
    expect((await ui.find({ type: 'Text', text: /92%/ }))?.props.color).toBe('error')
    await ui.unmount()
  })
}

test('the row steps aside for a survey and for a person who turned it off', async ($, on) => {
  world(on, { ...VI, bar: false })
  await $.session.start(START)
  await $.session.measure({ ...MEASURED, rateLimits: [...MEASURED.rateLimits], changed: [...MEASURED.changed] })

  const off = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await off.find({ type: 'Text', text: /%/ })).toBeUndefined()
  await off.unmount()

  const panel = await $.ui.mount({ ...PANEL, surface: 'desktop' })
  await panel.press({ key: 'bar' })
  await panel.unmount()

  const survey = await $.ui.mount({ ...BAND, surface: 'desktop', props: { ...BAND.props, hasSurvey: true } })
  expect(await survey.find({ type: 'Text', text: /%/ })).toBeUndefined()
  await survey.unmount()

  const shown = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await shown.find({ type: 'Text', text: /47%/ })).toBeDefined()
  await shown.unmount()
})

test('with no plan limits the row shows the context alone', async ($, on) => {
  world(on, VI)
  await $.session.start(START)
  await $.session.measure({ ...MEASURED, rateLimits: [], changed: ['context'] })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })

  expect((await ui.findAll({ type: 'Text', text: /%$/ })).map(one => one.text)).toEqual(['47%'])
  await ui.unmount()
})
