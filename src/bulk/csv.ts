/**
 * Small CSV reader / writer (RFC 4180) that also copes with what Excel and
 * Google Sheets save: a UTF-8 BOM, CRLF line ends, quoted cells with line
 * breaks, and `;` instead of `,` in some regional settings.
 */

/** Guesses the delimiter from the header line. */
function detectDelimiter(text: string): string {
  let header = ''
  let quoted = false
  for (const ch of text) {
    if (ch === '"') quoted = !quoted
    else if (!quoted && (ch === '\n' || ch === '\r')) break
    if (!quoted) header += ch
  }
  const count = (d: string) => header.split(d).length - 1
  const options = [',', ';', '\t']
  return options.reduce((best, d) => (count(d) > count(best) ? d : best), ',')
}

/** Parses CSV text into rows of cells. Empty lines are dropped. */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^﻿/, '')
  const delimiter = detectDelimiter(text)
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"'
          i++
        } else quoted = false
      } else cell += ch
      continue
    }
    if (ch === '"' && cell === '') quoted = true
    else if (ch === delimiter) {
      row.push(cell)
      cell = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else cell += ch
  }
  if (cell !== '' || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''))
}

const needsQuotes = /[",\r\n;]|^\s|\s$/

/** Writes rows as CSV with a BOM and CRLF, so Excel opens non-English text correctly. */
export function toCsv(rows: (string | number | boolean | null | undefined)[][]): string {
  const body = rows
    .map((r) =>
      r
        .map((v) => {
          const s = v == null ? '' : String(v)
          return needsQuotes.test(s) ? `"${s.replace(/"/g, '""')}"` : s
        })
        .join(','),
    )
    .join('\r\n')
  return `﻿${body}\r\n`
}
