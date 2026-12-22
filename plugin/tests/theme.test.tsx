import { expect, test } from 'claude-code/testing'

import { SCENES } from '../hooks/scenes'
import { START, VI, world } from './world'

const BACKDROP = {
  plugin: 'khuc-xa',
  component: 'Backdrop',
  requestId: 'backdrop',
  surface: 'desktop',
  props: { scene: 'than-am', plugin: 'khuc-xa', glass: false },
} as const

const run = (args: string) =>
  ({
    command: 'khuc-xa',
    args,
    origin: { kind: 'composer' },
    presentation: { isFullscreen: true, columns: 160 },
  }) as const

test('a first run starts in Obsidian, bubble included', async ($, on) => {
  const { painted } = world(on)

  await $.session.start(START)

  expect(painted.length).toBe(1)
  expect(painted[0]?.backdrop).toMatchObject({ scene: 'obsidian' })
  expect(painted[0]?.colors?.inputs).toBeDefined()
  expect(painted[0]?.style?.UserMessage).toBeDefined()
})

test('the next session starts in the theme that was chosen', async ($, on) => {
  const { painted } = world(on, { ...VI, theme: 'cuc-quang' })

  await $.session.start(START)

  expect(painted[0]?.backdrop).toMatchObject({ scene: 'cuc-quang' })
})

test('a person who chose the app look keeps it, and nobody’s theme is cleared', async ($, on) => {
  const { painted, seen } = world(on, { ...VI, theme: 'off' })

  await $.session.start(START)

  expect(painted).toEqual([])
  expect(seen.cleared).toBe(0)
})

test('an older app that refuses the bubble still gets the colours', async ($, on) => {
  const { tried, painted } = world(on, undefined, { refuses: look => look.style !== undefined })

  await $.session.start(START)

  expect(tried.length).toBe(2)
  expect(painted.length).toBe(1)
  expect(painted[0]?.backdrop).toMatchObject({ scene: 'obsidian' })
})

test('an app with no themes at all still starts the session', async ($, on) => {
  world(on, undefined, { refuses: () => true })

  expect(await $.session.start(START)).toEqual({ cwd: '/' })
})

test('a damaged store leaves the mod working on its defaults', async ($, on) => {
  const { painted, toasts } = world(on, undefined, { isStoreBroken: true })

  await $.session.start(START)
  expect(painted[0]?.backdrop).toMatchObject({ scene: 'obsidian' })

  // The pick still shows, and the person is told it will not be there next time.
  expect((await $.command.run(run('aurora'))).text).toMatch(/Aurora|Cực Quang/)
  expect(painted.at(-1)?.backdrop).toMatchObject({ scene: 'cuc-quang' })
  expect(toasts.length).toBe(1)
})

test('the backdrop is the scene the theme named, moving', async ($, on) => {
  world(on, VI)
  await $.session.start(START)
  const ui = await $.ui.mount(BACKDROP)

  expect((await ui.find({ type: 'Svg' }))?.props).toMatchObject({
    source: SCENES['than-am'].moving,
    isInteractive: true,
  })
  await ui.unmount()
})

test('the backdrop holds still for a person who turned motion off', async ($, on) => {
  world(on, { ...VI, motion: false })
  await $.session.start(START)
  const ui = await $.ui.mount(BACKDROP)

  expect((await ui.find({ type: 'Svg' }))?.props).toMatchObject({ source: SCENES['than-am'].still })
  await ui.unmount()
})

test('another mod’s backdrop is left alone', async ($, on) => {
  world(on, VI)
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>theirs</Text>
  })
  await $.session.start(START)
  const ui = await $.ui.mount({ ...BACKDROP, props: { ...BACKDROP.props, plugin: 'pond' } })

  expect(await ui.find({ type: 'Svg' })).toBeUndefined()
  await ui.unmount()
})

test('the command opens the panel', async ($, on) => {
  const { opened } = world(on, VI)
  await $.session.start(START)

  expect((await $.command.run(run(''))).text).toBe('Đã mở panel Khúc Xạ.')
  expect(opened).toEqual(['khuc-xa'])
})

test('the command says why when no panel can open', async ($, on) => {
  world(on, VI, { unplaced: 'no surface is attached' })
  await $.session.start(START)

  expect((await $.command.run(run(''))).text).toBe('Chưa mở được panel Khúc Xạ: no surface is attached')
})

test('the command switches straight to a theme and remembers it', async ($, on) => {
  const { painted, opened, saved } = world(on, VI)
  await $.session.start(START)

  expect((await $.command.run(run('than ấm'))).text).toBe('Đã chuyển sang Than Ấm.')
  expect(painted.at(-1)?.backdrop).toMatchObject({ scene: 'than-am' })
  expect(saved.at(-1)).toEqual({ ...VI, theme: 'than-am' })
  expect(opened).toEqual([])
})

test('the command gives the app its own look back', async ($, on) => {
  const { seen, saved } = world(on, VI)
  await $.session.start(START)

  expect((await $.command.run(run('off'))).text).toBe('Đã trả lại giao diện gốc của app.')
  expect(seen.cleared).toBe(1)
  expect(saved.at(-1)).toEqual({ ...VI, theme: 'off' })
})

test('a theme nobody made changes nothing and names the ones there are', async ($, on) => {
  const { painted, saved } = world(on, VI)
  await $.session.start(START)
  const before = painted.length

  const { text } = await $.command.run(run('neon'))

  expect(text).toMatch(/neon.*obsidian.*than-am.*cuc-quang.*off/)
  expect(painted.length).toBe(before)
  expect(saved).toEqual([])
})
