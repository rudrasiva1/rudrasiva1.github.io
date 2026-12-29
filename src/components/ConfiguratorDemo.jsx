import { useEffect, useState } from 'react'
import Choices from './Choices.jsx'
import { useModel } from './useModel.js'

// Every figure here is fictional and exists only for this demonstration.
const systems = {
  Hydraulic: { drive: 21000, perStop: 3100, maxStops: 5, about: 'A piston pushes the car up from below.', machine: 'The pump unit moves oil to the piston, which lifts the car.' },
  MRL: { drive: 34000, perStop: 3600, maxStops: 10, about: 'The machine sits inside the hoistway, so there’s no machine room.', machine: 'A compact motor turns the sheave at the top of the hoistway.' },
  Traction: { drive: 46000, perStop: 4200, maxStops: 16, about: 'Ropes run up to a machine room above the hoistway.', machine: 'The motor and controller sit in their own room above the hoistway.' },
}
const capacities = { 1500: 14000, 2500: 17500, 3500: 21500 } // pounds: cab cost
const doorTypes = { Centre: 400, Side: 0 }                    // extra per entrance
const finishes = { Wood: 1200, Steel: 1800, White: 0 }        // extra per cab
const parts = [
  { id: 'Whole', label: 'Whole' }, { id: 'Entrance', label: 'Entrance' }, { id: 'Cab', label: 'Cab' },
  { id: 'Hoistway', label: 'Hoistway' }, { id: 'Machine', label: 'Machine' }, { id: 'Pit', label: 'Pit' },
]
const steps = ['Request', 'Configured', 'Quoted', 'Awarded', 'Booked job']
const money = (n) => '$' + n.toLocaleString('en-CA')

export default function ConfiguratorDemo() {
  const [part, setPart] = useState('Whole')
  const [config, setConfig] = useState({ type: 'MRL', stops: 5, capacity: 2500, doorType: 'Centre', finish: 'Wood' })
  const [step, setStep] = useState(1)
  const { type, stops, capacity, doorType, finish } = config
  const system = systems[type]

  const { host, model, ready } = useModel(async () => {
    const { createElevator } = await import('../three/elevator.js')
    return (el) => createElevator(el, { ...config, part })
  })
  useEffect(() => { model.current?.update({ ...config, part }) }, [config, part])

  const about = {
    Whole: system.about + (ready ? ' Click a floor to call the car.' : ''),
    Entrance: 'What people see at each floor: the frame, the doors, the call button and the floor sign.',
    Cab: 'The part people ride in. Its size follows the capacity you choose.',
    Hoistway: type === 'Hydraulic'
      ? 'The shaft the car travels in. Steel rails keep it straight.'
      : 'The shaft the car travels in. Rails keep it straight, and a counterweight balances it.',
    Machine: system.machine,
    Pit: 'The space below the lowest floor, with buffers under the car and a ladder for access.',
  }[part]

  const lines = [
    ['Drive and controller', system.drive],
    ['Cab', capacities[capacity] + finishes[finish]],
    [`Entrances and rails, ${stops} stops`, stops * (system.perStop + doorTypes[doorType])],
  ]
  const total = lines.reduce((sum, [, cost]) => sum + cost, 0)

  // Changing the configuration means the quote has to be prepared again.
  const change = (next) => { setConfig({ ...config, ...next }); setStep(1) }

  return (
    <div className={ready ? 'panel with-model' : 'panel'}>
      <p className="panel-title">Sample configuration <small>Fictional prices</small></p>
      <div className="model">
        <Choices legend="Look at" name="part" options={parts} value={part} onChange={setPart} hideLegend />
        <div className="model-view" ref={host} />
        <p aria-live="polite">{about}</p>
      </div>
      <div className="controls">
        <Choices legend="System" name="system" options={Object.keys(systems)} value={type}
          onChange={(name) => change({ type: name, stops: Math.min(stops, systems[name].maxStops) })} />
        <div className="fields">
          <div className="stepper" role="group" aria-label="Number of stops">
            <span>Stops</span>
            <button type="button" aria-label="Remove a stop" disabled={stops <= 2} onClick={() => change({ stops: stops - 1 })}>−</button>
            <output>{stops}</output>
            <button type="button" aria-label="Add a stop" disabled={stops >= system.maxStops} onClick={() => change({ stops: stops + 1 })}>+</button>
          </div>
          <label className="select">
            <span>Capacity</span>
            <select value={capacity} onChange={(e) => change({ capacity: Number(e.target.value) })}>
              {Object.keys(capacities).map((lb) => (
                <option key={lb} value={lb}>{Number(lb).toLocaleString('en-CA')} lb</option>
              ))}
            </select>
          </label>
          <label className="select">
            <span>Doors</span>
            <select value={doorType} onChange={(e) => { change({ doorType: e.target.value }); setPart('Entrance') }}>
              <option value="Centre">Centre</option>
              <option value="Side">Side</option>
            </select>
          </label>
          <label className="select">
            <span>Cab finish</span>
            <select value={finish} onChange={(e) => { change({ finish: e.target.value }); setPart('Cab') }}>
              <option value="Wood">Wood</option>
              <option value="Steel">Stainless steel</option>
              <option value="White">White panels</option>
            </select>
          </label>
        </div>
        <dl className="costs">
          {lines.map(([label, cost]) => (
            <div key={label}><dt>{label}</dt><dd>{money(cost)}</dd></div>
          ))}
          <div className="total"><dt>Sample material cost</dt><dd>{money(total)}</dd></div>
        </dl>
        <ol className="steps" aria-label="Quote progress">
          {steps.map((name, i) => (
            <li key={name} className={i <= step ? 'done' : ''} aria-current={i === step ? 'step' : undefined}>{name}</li>
          ))}
        </ol>
        <button type="button" className="button" onClick={() => setStep(step === steps.length - 1 ? 1 : step + 1)}>
          {['', 'Generate quote', 'Mark as awarded', 'Convert to booked job', 'Start again'][step]}
        </button>
      </div>
    </div>
  )
}
