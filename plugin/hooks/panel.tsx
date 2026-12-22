import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { change, pick } from './actions'
import { COVERS } from './covers'
import { THEMES } from './prefs'
import { readPrefs } from './state'
import { WORDS } from './words'

export async function drawPanel($: EngineInterface, e: RenderInput<'Pane'>): Promise<RenderElement> {
  const prefs = await readPrefs($)
  const say = WORDS[prefs.lang]
  const { Box, Button, Text } = $.ui.resolve(e)
  const isPainted = e.surface === 'desktop' || e.surface === 'mobile'
  const onOff = (isOn: boolean) => (isOn ? say.on : say.off)

  const row = (key: string, words: string, label: string, onPress: () => Promise<unknown>) => (
    <Box justifyContent="space-between" alignItems="center" gap="md">
      <Text>{words}</Text>
      <Button key={key} label={label} onPress={onPress} />
    </Box>
  )

  return (
    <Box flexDirection="column" gap="md">
      {!isPainted && <Text dimColor>{say.notDrawnHere}</Text>}
      {THEMES.map(id => {
        const { name, line } = say.themes[id]
        const isInUse = prefs.theme === id
        const label = isInUse ? `${name}, ${say.inUse}` : name
        const press = () => pick($, id)

        if (e.surface !== 'desktop') {
          return (
            <Box flexDirection="column">
              <Button key={id} label={label} onPress={press} />
              <Text dimColor>{line}</Text>
            </Box>
          )
        }
        const { Svg } = $.ui.resolve(e)

        return (
          <Button key={id} label={label} plain onPress={press}>
            <Box flexDirection="column" gap="xs">
              <Svg source={COVERS[id]} alt={line} />
              <Box justifyContent="space-between" alignItems="center">
                <Text weight="semibold">{name}</Text>
                <Text size="caption" color={isInUse ? 'success' : 'suggestion'}>
                  {isInUse ? `● ${say.inUse}` : say.use}
                </Text>
              </Box>
              <Text size="caption" dimColor>
                {line}
              </Text>
            </Box>
          </Button>
        )
      })}
      {row('off', say.appLook, prefs.theme === 'off' ? say.inUse : say.use, () => pick($, 'off'))}
      {row('motion', say.motion, onOff(prefs.motion), () => change($, 'motion', isOn => !isOn))}
      {row('bar', say.bar, onOff(prefs.bar), () => change($, 'bar', isOn => !isOn))}
      {row('lang', say.language, prefs.lang === 'vi' ? 'Tiếng Việt' : 'English', () =>
        change($, 'lang', lang => (lang === 'vi' ? 'en' : 'vi')),
      )}
    </Box>
  )
}
