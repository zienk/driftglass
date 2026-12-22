// Renders the pictures the installers and the README use, from the mod's own art:
//   node tools/assets.mjs "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'

const browser = process.argv[2]
const work = mkdtempSync(join(tmpdir(), 'kx-'))
const { CRYSTAL, FAN } = await import('../plugin/hooks/art.ts')

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>${CRYSTAL.defs}${FAN.defs}
<radialGradient id="halo" cx=".62" cy=".42" r=".8"><stop stop-color="#2d63b8"/><stop offset="1" stop-color="#090c13"/></radialGradient>
<clipPath id="tile"><rect width="512" height="512" rx="112"/></clipPath></defs>
<style>.face{stop-color:#c3daff;stop-opacity:.72}.beam{stop-color:#fff;stop-opacity:1}.edge{stroke:#f0f6ff;stroke-width:3}</style>
<g clip-path="url(#tile)"><rect width="512" height="512" fill="url(#halo)"/><g transform="translate(-1023 -24)">${FAN.body}${CRYSTAL.body}</g></g></svg>`

let shots = 0
async function shoot(html, width, height, out) {
  shots += 1
  const page = join(work, `page${shots}.html`)
  rmSync(out, { force: true })
  writeFileSync(page, html)
  execFileSync(browser, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--default-background-color=00000000',
    `--user-data-dir=${join(work, `profile${shots}`)}`,
    `--window-size=${width},${height}`,
    `--screenshot=${resolve(out)}`,
    pathToFileURL(page).href,
  ])
  // On Windows the browser hands the work on and returns before the picture is there.
  for (let i = 0; i < 100 && !(existsSync(out) && statSync(out).size > 0); i += 1) {
    await wait(200)
  }
  await wait(300)
}
const full = svg => `<meta charset="utf-8"><style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`

await shoot(full(icon), 1024, 1024, 'plugin/.claude-plugin/icon.png')
execFileSync(process.execPath, ['tools/preview.mjs', join(work, 'preview.html'), 'covers'])
await shoot(readFileSync(join(work, 'preview.html'), 'utf8'), 1560, 236, 'assets/covers.png')
execFileSync(process.execPath, ['tools/preview.mjs', join(work, 'preview.html')])
await shoot(readFileSync(join(work, 'preview.html'), 'utf8'), 1500, 1640, 'assets/preview.png')
rmSync(work, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 })
