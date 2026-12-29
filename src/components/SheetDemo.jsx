import { useState } from 'react'

// Fictional items and prices.
const items = [
  ['Guide rail', 12, 185, 0.05],
  ['Door panel', 10, 420, 0],
  ['Bracket set', 24, 36, 0.1],
  ['Travel cable', 60, 14, 0.08],
]
const money = (n) => n.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const extended = ([, qty, unit, waste]) => qty * unit * (1 + waste)
const subtotal = items.reduce((sum, row) => sum + extended(row), 0)

const grid = [
  ...items.map((row, i) => {
    const r = i + 2
    return [
      { v: row[0], note: 'Typed in once. Every other column works from this name.' },
      { v: row[1], num: true, note: 'Quantity from the takeoff.' },
      { v: money(row[2]), num: true, f: `=XLOOKUP(A${r},Prices[Item],Prices[Unit])`, note: 'Finds the vendor price, so nobody retypes it.' },
      { v: `${Math.round(row[3] * 100)}%`, num: true, note: 'Waste allowance for this item.' },
      { v: money(extended(row)), num: true, f: `=B${r}*C${r}*(1+D${r})`, note: 'Quantity times price, plus waste.' },
    ]
  }),
  [{ v: 'Subtotal', bold: true }, {}, {}, {}, { v: money(subtotal), num: true, bold: true, f: '=SUM(E2:E5)', note: 'Adds up the material lines.' }],
  [{ v: 'Price at 20% margin', bold: true }, {}, {}, {}, { v: money(subtotal / 0.8), num: true, bold: true, f: '=ROUND(E6/(1-20%),2)', note: 'Margin on the selling price, not a markup on cost.' }],
]
const columns = ['Item', 'Qty', 'Unit cost', 'Waste', 'Extended']

export default function SheetDemo() {
  const [[r, c], select] = useState([0, 2])
  const cell = grid[r][c]
  return (
    <div className="panel sheet">
      <p className="panel-title">Material estimate <small>Fictional items and prices</small></p>
      <div className="formula" aria-live="polite">
        <b>{'ABCDE'[c]}{r + 2}</b>
        <code>{cell.f || cell.v}</code>
      </div>
      <div className="grid-scroll">
        <table>
          <thead>
            <tr><th aria-label="Row" />{columns.map((name) => <th key={name} scope="col">{name}</th>)}</tr>
          </thead>
          <tbody>
            {grid.map((row, i) => (
              <tr key={i}>
                <th scope="row">{i + 2}</th>
                {row.map((x, j) =>
                  x.v === undefined ? <td key={j} /> : (
                    <td key={j}>
                      <button
                        type="button"
                        className={`${x.num ? 'num' : ''} ${x.bold ? 'bold' : ''}`}
                        aria-pressed={r === i && c === j}
                        onClick={() => select([i, j])}
                      >
                        {x.v}
                      </button>
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">{cell.note} Select any cell to see its formula.</p>
    </div>
  )
}
