/** Heights of a thread at its start, its two bends and its end. */
type Curve = readonly [number, number, number, number]

/** Threads woven from one curve to another, thin at the hems and full in the middle. */
export function silk(from: Curve, to: Curve, lines: number, left: number, right: number, weight: number): string {
  const width = right - left
  const threads: string[] = []

  for (let i = 0; i < lines; i += 1) {
    const t = i / (lines - 1)
    const y = (at: 0 | 1 | 2 | 3) => Math.round(from[at] + (to[at] - from[at]) * t)
    const x = (part: number) => Math.round(left + width * part)
    const fullness = Math.sin(Math.PI * (0.12 + 0.76 * t))

    threads.push(
      `<path stroke-width="${(weight * (0.35 + 0.65 * fullness)).toFixed(2)}" stroke-opacity="${(0.22 + 0.62 * fullness).toFixed(2)}" ` +
        `d="M${left} ${y(0)}C${x(0.25)} ${y(1)} ${x(0.42)} ${y(1)} ${x(0.55)} ${Math.round((y(1) + y(2)) / 2)}S${x(0.82)} ${y(2)} ${right} ${y(3)}"/>`,
    )
  }

  return threads.join('')
}

/** A shard of cut crystal and the one beam that enters it. */
export const CRYSTAL = {
  defs:
    '<linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop class="face"/><stop class="face" offset="1" style="stop-opacity:.05"/></linearGradient>' +
    '<linearGradient id="back" x1="1" y1="0" x2="0" y2="1"><stop class="face"/><stop class="face" offset="1" style="stop-opacity:.02"/></linearGradient>' +
    '<linearGradient id="beam" x1="1" y1="0" x2="0" y2="0"><stop class="beam" style="stop-opacity:0"/><stop class="beam" offset="1"/></linearGradient>',
  body:
    '<path fill="url(#beam)" d="M1660 70L1376 214L1377 220L1660 84Z"/>' +
    '<path fill="url(#back)" d="M1306 84L1396 214L1364 398L1262 470L1186 318L1222 160Z"/>' +
    '<path fill="url(#face)" d="M1306 84L1318 236L1222 160Z"/><path fill="url(#face)" d="M1318 236L1396 214L1364 398Z"/>' +
    '<path fill="url(#face)" d="M1222 160L1318 236L1250 336L1186 318Z"/><path fill="url(#back)" d="M1318 236L1364 398L1262 470L1250 336Z"/>' +
    '<path class="edge" fill="none" stroke-width="1.5" stroke-linejoin="round" d="M1306 84L1396 214L1364 398L1262 470L1186 318L1222 160ZM1306 84L1318 236L1396 214M1318 236L1222 160M1318 236L1364 398M1318 236L1250 336L1186 318M1250 336L1262 470"/>',
}

const RAYS = ['#7ff0e6', '#8fdcff', '#5cc0ff', '#4a98ff', '#6480ff', '#8b7cff', '#b48cff']

/** The light the crystal lets out, ice at one hem and violet at the other. */
export const FAN = {
  defs: RAYS.map(
    (color, i) =>
      `<linearGradient id="r${i}" gradientUnits="userSpaceOnUse" x1="1216" y1="300" x2="-60" y2="${500 + i * 78}">` +
      `<stop stop-color="${color}" stop-opacity=".95"/><stop offset=".4" stop-color="${color}" stop-opacity=".36"/>` +
      `<stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient>`,
  ).join(''),
  body: RAYS.map((_, i) => {
    const top = 430 + i * 84
    const exit = 276 + i * 7

    return `<path fill="url(#r${i})" d="M1218 ${exit}L-120 ${top}V${top + 98}L1216 ${exit + 8}Z"/>`
  }).join(''),
}
