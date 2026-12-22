// Draws every theme on one page, from the same art the mod sends.
//   node tools/preview.mjs [out.html] [covers]     with `covers`, the three covers alone
import { writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

// The mod imports its files with no ending, as Claude Code allows. Node wants one.
registerHooks({
  resolve: (name, context, next) =>
    next(name.startsWith('.') && !/\.\w+$/.test(name) ? `${name}.ts` : name, context),
})

const { PALETTES } = await import('../plugin/hooks/looks.ts')
const { SCENES } = await import('../plugin/hooks/scenes.ts')
const { COVERS } = await import('../plugin/hooks/covers.ts')
const { WORDS } = await import('../plugin/hooks/words.ts')

const frame = (svg, mode) =>
  `<iframe title="" srcdoc="${`<meta name=color-scheme content=${mode}><style>html{color-scheme:${mode}}body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${
    // A frame follows the machine's mode, so the light half is switched on or off by hand here.
    svg.replace('(prefers-color-scheme: light)', mode === 'light' ? 'all' : 'not all')
  }`.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"></iframe>`

const window_ = (id, mode) => {
  const c = PALETTES[id][mode]
  const say = WORDS.vi.themes[id]

  return `<section style="--s0:${c['surface-0']};--s1:${c['surface-1']};--s2:${c['surface-2']};--t:${c['text-primary']};--t2:${c['text-secondary']};--m:${c['text-muted']};--ub:${c['bg-user']};--ut:${c['text-user']};--a:${PALETTES[id].roles.accent}">
${frame(SCENES[id].moving, mode)}
<div class="chat"><p class="me">Sửa giúp mình lỗi đăng nhập nhé</p><p class="tool">Đã đọc 3 file</p>
<p>Lỗi nằm ở chỗ phiên hết hạn mà không được làm mới. <b>${say.name}</b>: ${say.line}.</p><p class="muted">2 phút trước</p>
<div class="bar">${[['ngữ cảnh', 47], ['5 giờ', 18], ['tuần', 32]]
  .map(([label, used]) => `<span class="muted">${label}</span><i><b style="width:${used}%"></b></i><span>${used}%</span>`)
  .join('')}</div><div class="box">Nhập tin nhắn…</div></div></section>`
}

const page = `<!doctype html><meta charset="utf-8"><title>Khúc Xạ</title><style>
body{margin:0;padding:20px;font:15px/1.55 system-ui;display:grid;grid-template-columns:1fr 1fr;gap:18px}
section{position:relative;height:440px;border-radius:14px;overflow:hidden;color:var(--t);background:var(--s0)}
iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.chat{position:absolute;inset:0;max-width:440px;margin:auto;padding:24px;display:flex;flex-direction:column;gap:12px;background:color-mix(in srgb,var(--s0) 45%,transparent)}
p{margin:0}.me{align-self:flex-end;background:var(--ub);color:var(--ut);padding:10px 16px;border-radius:18px 18px 6px 18px;border:1px solid color-mix(in srgb,var(--t) 20%,transparent);box-shadow:0 4px 14px #0000002e}
.tool{color:var(--t2);background:var(--s1);border:1px solid color-mix(in srgb,var(--t) 10%,transparent);border-radius:10px;padding:2px 10px}
.muted{color:var(--m)}.bar{margin-top:auto;display:flex;align-items:center;gap:8px;font-size:12px}.bar i{width:44px;height:4px;border-radius:4px;overflow:hidden;background:color-mix(in srgb,var(--t) 16%,transparent)}.bar b{display:block;height:100%;background:var(--a)}.bar span+.muted{margin-left:10px}
.box{background:var(--s2);border-radius:14px;padding:14px;color:var(--m);border:1px solid color-mix(in srgb,var(--t) 12%,transparent)}
.covers{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.covers img{width:100%;aspect-ratio:16/7;object-fit:cover;border-radius:14px}
</style><div class="covers">${Object.values(COVERS)
  // Each cover names its paints alike, so each needs a page of its own.
  .map(svg => `<img alt="" src="data:image/svg+xml,${encodeURIComponent(svg)}">`)
  .join('')}</div>${process.argv[3] === 'covers' ? '' : Object.keys(SCENES)
  .flatMap(id => ['dark', 'light'].map(mode => window_(id, mode)))
  .join('')}`

writeFileSync(process.argv[2] ?? 'preview.html', page)
