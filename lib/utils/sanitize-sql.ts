const SPLIT_KEYWORDS: [RegExp, string][] = [
  [/\bOR\s+DER\s+BY\b/gi, "ORDER BY"],
  [/\bGR\s+OUP\s+BY\b/gi, "GROUP BY"],
  [/\bLE\s+FT\s+JOIN\b/gi, "LEFT JOIN"],
  [/\bRI\s+GHT\s+JOIN\b/gi, "RIGHT JOIN"],
  [/\bIN\s+NER\s+JOIN\b/gi, "INNER JOIN"],
  [/\bCR\s+OSS\s+JOIN\b/gi, "CROSS JOIN"],
  [/\bFU\s+LL\s+JOIN\b/gi, "FULL JOIN"],
  [/\bSE\s+LECT\b/gi, "SELECT"],
  [/\bDI\s+STINCT\b/gi, "DISTINCT"],
  [/\bWH\s+ERE\b/gi, "WHERE"],
  [/\bHA\s+VING\b/gi, "HAVING"],
  [/\bLI\s+MIT\b/gi, "LIMIT"],
  [/\bOF\s+FSET\b/gi, "OFFSET"],
  [/\bUN\s+ION\b/gi, "UNION"],
  [/\bEX\s+CEPT\b/gi, "EXCEPT"],
  [/\bIN\s+TERSECT\b/gi, "INTERSECT"],
  [/\bCO\s+UNT\b/gi, "COUNT"],
  [/\bAV\s+G\b/gi, "AVG"],
  [/\bSU\s+M\b/gi, "SUM"],
  [/\bMI\s+N\b/gi, "MIN"],
  [/\bMA\s+X\b/gi, "MAX"],
  [/\bCA\s+SE\b/gi, "CASE"],
  [/\bWH\s+EN\b/gi, "WHEN"],
  [/\bTH\s+EN\b/gi, "THEN"],
  [/\bEL\s+SE\b/gi, "ELSE"],
  [/\bCO\s+ALESCE\b/gi, "COALESCE"],
  [/\bNU\s+LLIF\b/gi, "NULLIF"],
  [/\bCR\s+EATE\b/gi, "CREATE"],
  [/\bIN\s+TERVAL\b/gi, "INTERVAL"],
  [/\bCU\s+RRENT_DATE\b/gi, "CURRENT_DATE"],
  [/\bCU\s+RRENT_TIMESTAMP\b/gi, "CURRENT_TIMESTAMP"],
]

export function sanitizeSql(sql: string): string {
  if (!sql) return sql

  const segments: { text: string; quoted: boolean }[] = []
  let current = ""
  let inQuote = false
  let quoteChar = ""

  for (let i = 0; i < sql.length; i++) {
    const char = sql[i]

    if (!inQuote && (char === "'" || char === '"')) {
      if (current) segments.push({ text: current, quoted: false })
      current = char
      inQuote = true
      quoteChar = char
    } else if (inQuote && char === quoteChar) {
      if (sql[i + 1] === quoteChar) {
        current += char + char
        i++
      } else {
        current += char
        segments.push({ text: current, quoted: true })
        current = ""
        inQuote = false
        quoteChar = ""
      }
    } else {
      current += char
    }
  }

  if (current) {
    segments.push({ text: current, quoted: inQuote })
  }

  return segments
    .map(seg => {
      if (seg.quoted) return seg.text

      let text = seg.text
      for (const [pattern, replacement] of SPLIT_KEYWORDS) {
        text = text.replace(pattern, replacement)
      }
      return text
    })
    .join("")
}
