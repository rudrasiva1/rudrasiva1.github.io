import { useEffect, useState } from 'react'
import Choices from './Choices.jsx'
import { useModel } from './useModel.js'

// Fictional prices and orders, used only for this demonstration.
const sizes = { Small: [10, 1], Medium: [12, 1.5], Large: [14, 1.75] } // base, each topping
const toppingNames = ['Pepperoni', 'Mushrooms', 'Green peppers', 'Black olives', 'Onions', 'Pineapple']
const tillItems = [['Pepperoni slice', 4], ['Veggie slice', 4], ['Large pizza', 14], ['10 wings', 11], ['Garlic bread', 5], ['Can of pop', 2]]
const flow = ['New', 'Preparing', 'Ready', 'Completed']
const TAX = 0.13
const cents = (n) => Math.round(n * 100) / 100
const money = (n) => '$' + n.toFixed(2)
const withTax = (n) => cents(n + cents(n * TAX))

export default function PizzaDemo() {
  const [view, setView] = useState('online')
  const [orders, setOrders] = useState([{ id: 101, from: 'Phone', what: 'Medium pizza, 10 wings', total: 25.99, at: 1 }])
  const waiting = orders.filter((o) => o.at === 0).length

  const add = (order) => setOrders((list) => [{ ...order, id: 101 + list.length }, ...list])
  const advance = (id) => setOrders((list) => list.map((o) => (o.id === id ? { ...o, at: o.at + 1 } : o)))

  return (
    <div className="panel pizza-demo">
      <p className="panel-title">Take an order <small>Fictional prices and orders</small></p>
      <Choices
        legend="Screen" name="screen" hideLegend value={view} onChange={setView}
        options={[{ id: 'online', label: 'Online' }, { id: 'till', label: 'Till' }, { id: 'orders', label: 'Orders', badge: waiting }]}
      />
      <div hidden={view !== 'online'}><Online onOrder={add} onSeeOrders={() => setView('orders')} /></div>
      {view === 'till' && <Till onOrder={add} />}
      {view === 'orders' && <Orders orders={orders} onAdvance={advance} />}
    </div>
  )
}

function Online({ onOrder, onSeeOrders }) {
  const [size, setSize] = useState('Large')
  const [side, setSide] = useState('Whole')
  const [toppings, setToppings] = useState({ Pepperoni: 'Whole' })
  const [placed, setPlaced] = useState(false)
  const { host, model, ready } = useModel(async () => {
    const { createPizza } = await import('../three/pizza.js')
    return (el) => createPizza(el, { size, toppings })
  })
  useEffect(() => { model.current?.update({ size, toppings }) }, [size, toppings])

  const chosen = Object.entries(toppings)
  const [base, each] = sizes[size]
  const price = base + chosen.length * each

  function toggle(name) {
    setPlaced(false)
    const next = { ...toppings }
    // Tapping again removes a topping; tapping with another side chosen moves it.
    if (next[name] === side) delete next[name]
    else next[name] = side
    setToppings(next)
  }
  function order() {
    const list = chosen.map(([name, where]) => name.toLowerCase() + (where === 'Whole' ? '' : ` (${where.toLowerCase()} half)`))
    onOrder({ from: 'Online', what: `${size} pizza${list.length ? ': ' + list.join(', ') : ', cheese only'}`, total: withTax(price), at: 0 })
    model.current?.twirl()
    setPlaced(true)
  }

  return (
    <div className={ready ? 'builder ready' : 'builder'}>
      <div className="pizza-view" ref={host} />
      <div>
        <Choices legend="Size" name="pizza-size" options={Object.keys(sizes)} value={size} onChange={(s) => { setSize(s); setPlaced(false) }} />
        <Choices legend="Put toppings on" name="pizza-side" value={side} onChange={setSide}
          options={[{ id: 'Whole', label: 'Whole' }, { id: 'Left', label: 'Left half' }, { id: 'Right', label: 'Right half' }]} />
        <div className="toppings" role="group" aria-label={`Toppings, ${money(each)} each`}>
          {toppingNames.map((name) => (
            <button key={name} type="button" aria-pressed={name in toppings} onClick={() => toggle(name)}>
              {name}
              {toppings[name] && <small>{toppings[name] === 'Whole' ? 'Whole' : `${toppings[name]} half`}</small>}
            </button>
          ))}
        </div>
        <dl className="costs">
          <div><dt>{size} cheese pizza</dt><dd>{money(base)}</dd></div>
          <div><dt>{chosen.length} {chosen.length === 1 ? 'topping' : 'toppings'} at {money(each)}</dt><dd>{money(chosen.length * each)}</dd></div>
          <div className="total"><dt>Total before tax</dt><dd>{money(price)}</dd></div>
        </dl>
        {placed ? (
          <>
            <p className="hint" role="status">Order placed. It’s waiting on the restaurant’s screen.</p>
            <button type="button" className="button" onClick={onSeeOrders}>See it arrive in Orders</button>
          </>
        ) : (
          <button type="button" className="button" onClick={order}>Place order</button>
        )}
      </div>
    </div>
  )
}

function Till({ onOrder }) {
  const [lines, setLines] = useState({})
  const [stage, setStage] = useState('ring') // ring, pay, done
  const [given, setGiven] = useState(null)

  const ticket = tillItems.filter(([name]) => lines[name])
  const subtotal = ticket.reduce((sum, [name, price]) => sum + price * lines[name], 0)
  const total = withTax(subtotal)
  const count = (name, by) => setLines({ ...lines, [name]: Math.max(0, (lines[name] || 0) + by) })
  const bills = [20, 50, 100].filter((bill) => bill > total).slice(0, 2)

  function finish(amount) {
    setGiven(amount)
    setStage('done')
    onOrder({ from: 'Till', what: ticket.map(([name]) => `${lines[name]} × ${name.toLowerCase()}`).join(', '), total, at: 1 })
  }
  function next() { setLines({}); setGiven(null); setStage('ring') }

  return (
    <div className="till">
      <div className="keys" role="group" aria-label="Menu items">
        {tillItems.map(([name, price]) => (
          <button key={name} type="button" disabled={stage !== 'ring'} onClick={() => count(name, 1)}>
            {name}<small>{money(price)}</small>
          </button>
        ))}
      </div>
      <div className="ticket">
        <p><strong>Walk-in order</strong></p>
        {ticket.length === 0 && <p className="hint">Tap items to add them here.</p>}
        <ul>
          {ticket.map(([name, price]) => (
            <li key={name}>
              <span>{name}</span>
              {stage === 'ring' ? (
                <span className="qty">
                  <button type="button" aria-label={`One less ${name}`} onClick={() => count(name, -1)}>−</button>
                  <b>{lines[name]}</b>
                  <button type="button" aria-label={`One more ${name}`} onClick={() => count(name, 1)}>+</button>
                </span>
              ) : <b className="qty">× {lines[name]}</b>}
              <b>{money(price * lines[name])}</b>
            </li>
          ))}
        </ul>
        {ticket.length > 0 && (
          <dl className="costs">
            <div><dt>HST (13%)</dt><dd>{money(cents(subtotal * TAX))}</dd></div>
            <div className="total"><dt>Total</dt><dd>{money(total)}</dd></div>
          </dl>
        )}
        {stage === 'ring' && ticket.length > 0 && (
          <button type="button" className="button" onClick={() => setStage('pay')}>Pay {money(total)}</button>
        )}
        {stage === 'pay' && (
          <div className="cash" role="group" aria-label="Cash received">
            <span>Cash received</span>
            <button type="button" onClick={() => finish(total)}>Exact</button>
            {bills.map((bill) => <button key={bill} type="button" onClick={() => finish(bill)}>${bill}</button>)}
            <button type="button" className="text" onClick={() => setStage('ring')}>Back to order</button>
          </div>
        )}
        {stage === 'done' && (
          <>
            <p className="change" role="status">Change <strong>{money(cents(given - total))}</strong></p>
            <p className="hint">Sent to the kitchen. It’s in Orders now.</p>
            <button type="button" className="button" onClick={next}>Next order</button>
          </>
        )}
      </div>
    </div>
  )
}

function Orders({ orders, onAdvance }) {
  return (
    <>
      <ul className="orders">
        {orders.map((o) => (
          <li key={o.id} className={o.at === 0 ? 'new' : undefined}>
            <div><strong>#{o.id}, {o.from.toLowerCase()}</strong><span>{o.what}</span></div>
            <b>{money(o.total)}</b>
            {o.at < flow.length - 1 ? (
              <button type="button" onClick={() => onAdvance(o.id)} aria-label={`Order ${o.id} is ${flow[o.at]}. ${['Accept', 'Mark ready', 'Complete'][o.at]}`}>
                {['Accept', 'Mark ready', 'Complete'][o.at]}
              </button>
            ) : <em>Completed</em>}
            <Progress at={o.at} />
          </li>
        ))}
      </ul>
      <p className="hint">Online, phone and till orders all land in the same list.</p>
    </>
  )
}

const Progress = ({ at }) => (
  <ol className="steps" aria-label="Order progress">
    {flow.map((name, i) => <li key={name} className={i <= at ? 'done' : ''} aria-current={i === at ? 'step' : undefined}>{name}</li>)}
  </ol>
)
