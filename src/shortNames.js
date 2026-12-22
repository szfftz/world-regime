// 編年表的字放不放得下：量字寬、算折成幾行；欄窄時用的國名簡稱。
// 國名簡稱：全名放得下就用全名，放不下才換成這裡的簡稱（兩三個字，欄寬 50px 也放得下）；沒列的國家全名本來就短，不用簡稱
export const SHORT = {
  sa: '沙烏地', ae: '阿聯',
  dz: '阿爾及', mr: '茅利塔', cd: '剛果金', cg: '剛果布', gq: '赤幾', cf: '中非', st: '聖多美', bf: '布吉納', gw: '幾比索', mg: '馬達',
  li: '列支', si: '斯洛文', hr: '克羅埃', ba: '波赫', me: '蒙特', al: '阿爾巴',
  cr: '哥斯大', tt: '千里達', vc: '聖文森', kn: '聖基茨', ag: '安地卡',
  pg: '巴紐', sb: '索羅門', mh: '馬紹爾', fm: '密克',
}

// 量過的記起來（字型 → 字 → 寬）：同一個字級下，名字、黨名、日期每次重排都會再量一次。
// 縮放的動畫每一格字級都不一樣：字型的種類多了就整個清掉重來，不會一直長大
const widths = new Map()
function cached(font, text, measure) {
  let of = widths.get(font)
  if (!of) {
    if (widths.size >= 24) widths.clear()
    widths.set(font, (of = new Map()))
  }
  let w = of.get(text)
  if (w === undefined) of.set(text, (w = measure()))
  return w
}
// 網頁字型載好後字寬會變：量過的作廢
export const clearTextCache = () => widths.clear()

let ctx
// 量一段字有多寬（跟畫面上同一套字型）
export function textWidth(text, font) {
  return cached(font, text, () => {
    ctx ??= document.createElement('canvas').getContext('2d')
    ctx.font = font
    return ctx.measureText(text).width
  })
}

// 全名放得進 width 就用全名，不然用簡稱
export function fitCountryName(c, width, font, tracking = 0) {
  const full = c.zh, short = SHORT[c.key] ?? full
  if (short === full) return full
  return textWidth(full, font) + tracking * full.length <= width ? full : short
}

// 跟畫面同一套折行：中文一字可折、英文單字不拆（單字比一行寬才拆）、開括號不留在行尾
const OPEN = new Set(['（', '「', '『', '《', '〈', '【', '［', '〔', '“', '‘', '(', '[', '{'])
const CLOSE = new Set(['）', '」', '』', '》', '〉', '】', '］', '〕', '”', '’', ')', ']', '}', '、', '。', '，', '．', '！', '？', '：', '；'])
const BREAK = new Set([' ', '\u00a0', '-', '/', '／', '·', '・'])
const isCjk = (ch) => {
  const c = ch.codePointAt(0)
  return (c >= 0x2e80 && c <= 0x9fff) || (c >= 0xf900 && c <= 0xfaff) || (c >= 0xff00 && c <= 0xffef)
}
function tokens(text) {
  const out = []
  let buf = ''
  const flush = () => { if (buf) { out.push(buf); buf = '' } }
  for (const ch of text) {
    if (BREAK.has(ch) || isCjk(ch) || OPEN.has(ch) || CLOSE.has(ch)) { flush(); out.push(ch) }
    else buf += ch
  }
  flush()
  return out
}

// 全形括號旁邊畫面常常多擠幾 px 才折行；拆成幾段，中間插 <wbr> 讓它該折就折
const BREAK_AFTER = new Set(['（', '「', '『', '《', '〈', '【', '［', '〔', '“', '‘'])
const BREAK_BEFORE = new Set(['）', '」', '』', '》', '〉', '】', '］', '〕', '”', '’'])
export function breakParts(text) {
  if (!text) return ['']
  const parts = []
  let buf = ''
  for (const ch of text) {
    if (BREAK_BEFORE.has(ch) && buf) { parts.push(buf); buf = ch }
    else {
      buf += ch
      if (BREAK_AFTER.has(ch)) { parts.push(buf); buf = '' }
    }
  }
  if (buf) parts.push(buf)
  return parts
}

let dateEl
// 日期用 tabular-nums，比 canvas 量到的寬；照畫面上的寫法量
export function dateTextWidth(text, font) {
  return cached(`date|${font}`, text, () => {
    dateEl ??= document.createElement('span')
    if (!dateEl.isConnected) {
      dateEl.style.cssText = 'position:absolute;left:-9999px;top:0;white-space:nowrap'
      document.body.appendChild(dateEl)
    }
    dateEl.style.font = font // font 這個簡寫會把 font-variant 重設，後面兩行要每次再設
    dateEl.style.letterSpacing = '-0.03em'
    dateEl.style.fontVariantNumeric = 'tabular-nums'
    dateEl.textContent = text
    return dateEl.getBoundingClientRect().width
  })
}

// 一段字折成幾行；一個字都比 inner 寬就回 99，代表放不進去
export function wrapLines(text, inner, font) {
  if (!text) return 0
  if (inner <= 0) return 99
  if (textWidth(text, font) <= inner) return 1
  const toks = tokens(text)
  let lines = 1, w = 0, last = '', lastW = 0
  const placeChar = (ch) => {
    const cw = textWidth(ch, font)
    if (cw > inner) return false
    if (w > 0 && w + cw > inner) { lines++; w = cw }
    else w += cw
    last = ch; lastW = cw
    return true
  }
  for (let i = 0; i < toks.length; i++) {
    const tok = toks[i]
    const next = toks[i + 1]
    // 開括號不留在行尾：後面那個字放不下，就一起折到下一行
    if (OPEN.has(tok) && next && w > 0 && w + textWidth(tok, font) + textWidth(next, font) > inner) {
      lines++; w = 0; last = ''; lastW = 0
    }
    const cw = textWidth(tok, font)
    if (cw > inner) {
      for (const ch of tok) if (!placeChar(ch)) return 99
    } else if (w > 0 && w + cw > inner) {
      // 頓號、收括號不能放在行首：前一個字一起折下來
      if (CLOSE.has(tok) && last) {
        lines++; w = lastW + cw; last = tok; lastW = cw
        if (w > inner) { lines++; w = cw }
      } else {
        lines++; w = cw; last = tok; lastW = cw
      }
    } else {
      w += cw; last = tok; lastW = cw
    }
  }
  return lines
}
