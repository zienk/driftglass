import type { Register } from 'claude-code'

import { loadPrefs, paint, pick } from './actions'
import { drawBar } from './bar'
import { toUsage } from './meter'
import { drawPanel } from './panel'
import { parseThemeArg, THEMES } from './prefs'
import { SCENES } from './scenes'
import { readPrefs, writeUsage } from './state'
import { WORDS } from './words'

const NAME = 'khuc-xa'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // A theme is a coat of paint: whatever goes wrong with it, the session starts.
    try {
      const { theme, lang } = await loadPrefs($)
      await $.command.register({
        name: NAME,
        description: WORDS[lang].command,
        argumentHint: '[obsidian|than-am|cuc-quang|off]',
        immediate: true,
      })

      if (theme !== 'off') {
        await paint($, theme)
      }
      const { context, rateLimits } = await $.session.usage()
      await writeUsage($, toUsage(context, rateLimits))
    } catch (error) {
      $.ui.log(`khuc-xa: ${String(error)}`)
    }

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await writeUsage($, toUsage(e.context, e.rateLimits))

    return next(e)
  })

  on('command.run', { command: NAME }, async ($, e) => {
    const say = WORDS[(await readPrefs($)).lang]
    const typed = e.args.trim()

    if (typed === '') {
      const pane = await $.ui.open({ id: NAME, title: 'Khúc Xạ' })

      return { text: pane.isPlaced ? say.opened : `${say.notOpened}: ${pane.reason}`, isTextDisplayOnly: true }
    }
    const theme = parseThemeArg(typed)

    if (theme === null) {
      return { text: say.unknown(typed), isTextDisplayOnly: true }
    }
    const { isDrawn } = await pick($, theme)

    if (theme === 'off') {
      return { text: say.cleared, isTextDisplayOnly: true }
    }
    const changed = say.changed(say.themes[theme].name)

    return { text: isDrawn ? changed : `${changed} ${say.notDrawnHere}`, isTextDisplayOnly: true }
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    const scene = THEMES.find(id => id === e.props.scene)

    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.plugin !== NAME || scene === undefined) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const { motion, lang } = await readPrefs($)

    return <Svg source={motion ? SCENES[scene].moving : SCENES[scene].still} alt={WORDS[lang].scene} isInteractive />
  })

  on('ui.render', { component: 'Pane', requestId: NAME }, drawPanel)
  on('ui.render', { component: 'AbovePrompt' }, drawBar)
}
