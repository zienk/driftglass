import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { type Level, meters } from './meter'
import { readPrefs, readUsage } from './state'

const INK: Record<Level, string> = { calm: 'suggestion', warn: 'warning', full: 'error' }
/** Cells the three meters need; with fewer, the numbers stand alone. */
const ROOM = 72

export async function drawBar(
  $: EngineInterface,
  e: RenderInput<'AbovePrompt'>,
  next: (e: RenderInput<'AbovePrompt'>) => Promise<RenderElement>,
): Promise<RenderElement> {
  const { bar, lang } = await readPrefs($)
  const shown = meters(await readUsage($), lang)

  if (!bar || e.props.hasSurvey || shown.length === 0) {
    return next(e)
  }
  const { Box, Text } = $.ui.resolve(e)
  const isTerminal = e.surface === 'terminal'
  const height = isTerminal ? 1 : 0.3

  return (
    <Box gap={isTerminal ? 2 : 'lg'} alignItems="center">
      {shown.map(({ label, percent, level }) => (
        <Box gap={isTerminal ? 1 : 'sm'} alignItems="center">
          <Text size="caption" dimColor>
            {label}
          </Text>
          {e.props.bodyColumns >= ROOM && (
            <Box width={10} height={height} backgroundColor={isTerminal ? 'userMessageBackground' : 'promptBorder'}>
              <Box width={`${percent}%`} height={height} backgroundColor={INK[level]} />
            </Box>
          )}
          <Text size="caption" tabular color={level === 'calm' ? undefined : INK[level]}>
            {`${percent}%`}
          </Text>
        </Box>
      ))}
    </Box>
  )
}
