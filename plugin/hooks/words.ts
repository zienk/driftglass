import type { Lang, ThemeId, Usage } from '../types'

export type Words = {
  command: string
  themes: Record<ThemeId, { name: string; line: string }>
  inUse: string
  use: string
  motion: string
  bar: string
  language: string
  appLook: string
  on: string
  off: string
  opened: string
  notOpened: string
  notSaved: string
  changed: (name: string) => string
  cleared: string
  unknown: (typed: string) => string
  notDrawnHere: string
  scene: string
  meters: Record<keyof Usage, string>
}

const TYPED = '`obsidian`, `than-am`, `cuc-quang`, `off`'

export const WORDS: Record<Lang, Words> = {
  vi: {
    command: 'Mở panel Khúc Xạ để đổi theme, nền chuyển động và dòng hạn mức',
    themes: {
      obsidian: { name: 'Obsidian', line: 'Đen lạnh, sáng pha lê' },
      'than-am': { name: 'Than Ấm', line: 'Than nâu, sáng giấy kem' },
      'cuc-quang': { name: 'Cực Quang', line: 'Dải sóng màu mềm' },
    },
    inUse: 'Đang dùng',
    use: 'Bật',
    motion: 'Nền chuyển động',
    bar: 'Dòng hạn mức',
    language: 'Ngôn ngữ',
    appLook: 'Giao diện gốc',
    on: 'Đang bật',
    off: 'Đang tắt',
    opened: 'Đã mở panel Khúc Xạ.',
    notOpened: 'Chưa mở được panel Khúc Xạ',
    notSaved: 'Khúc Xạ chưa lưu được lựa chọn này cho phiên sau.',
    changed: name => `Đã chuyển sang ${name}.`,
    cleared: 'Đã trả lại giao diện gốc của app.',
    unknown: typed => `Không có theme "${typed}". Dùng được: ${TYPED}.`,
    notDrawnHere: 'Theme chỉ hiện trong app Claude trên máy tính và điện thoại.',
    scene: 'Dải sáng trôi chậm phía sau cuộc trò chuyện',
    meters: { context: 'ngữ cảnh', fiveHour: '5 giờ', week: 'tuần' },
  },
  en: {
    command: 'Open the Khúc Xạ panel: themes, moving backdrop and usage row',
    themes: {
      obsidian: { name: 'Obsidian', line: 'Cold black, crystal light' },
      'than-am': { name: 'Ember', line: 'Warm charcoal, cream paper' },
      'cuc-quang': { name: 'Aurora', line: 'Soft ribbons of colour' },
    },
    inUse: 'In use',
    use: 'Use',
    motion: 'Moving backdrop',
    bar: 'Usage row',
    language: 'Language',
    appLook: 'App default look',
    on: 'On',
    off: 'Off',
    opened: 'Khúc Xạ panel opened.',
    notOpened: 'The Khúc Xạ panel could not open',
    notSaved: 'Khúc Xạ could not save this choice for the next session.',
    changed: name => `Switched to ${name}.`,
    cleared: 'Back to the app’s own look.',
    unknown: typed => `There is no theme "${typed}". Try ${TYPED}.`,
    notDrawnHere: 'Themes show in the Claude desktop and mobile apps only.',
    scene: 'A band of light drifting slowly behind the conversation',
    meters: { context: 'context', fiveHour: '5 hours', week: 'week' },
  },
}
