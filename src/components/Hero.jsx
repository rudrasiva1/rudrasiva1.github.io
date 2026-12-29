import { useEffect, useState } from 'react'
import { floors } from '../data/content.js'
import ResumeButton from './ResumeButton.jsx'
import { useModel } from './useModel.js'

export default function Hero() {
  // Top floor first in the list, so the ground floor is the last one.
  const [stop, setStop] = useState(floors.length - 1)
  const { host, model, ready } = useModel(async () => {
    const { createBuilding } = await import('../three/building.js')
    return (el) => createBuilding(el, { onSelect: setStop })
  })

  // Once the model is in place, the elevator takes its first ride by itself.
  useEffect(() => {
    if (!ready) return
    const ride = setTimeout(() => setStop((s) => (s === floors.length - 1 ? 0 : s)), 700)
    return () => clearTimeout(ride)
  }, [ready])
  useEffect(() => { model.current?.goTo(stop) }, [stop, ready])

  return (
    <section id="home" className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <h1>I’m Siva. I build software and spreadsheets that make everyday work easier.</h1>
          <p>
            Some days that’s an ordering system for a restaurant. Other days it’s an Excel tool that
            prices an elevator. Either way, I start by learning how people do the job now.
          </p>
          <div className="actions">
            <a className="button solid" href="#projects">View projects</a>
            <ResumeButton className="button" />
            <a className="button" href="#contact">Contact me</a>
          </div>
        </div>

        <div className={ready ? 'lift ready' : 'lift'}>
          <div className="lift-view" ref={host} />
          <div className="lift-panel" role="group" aria-label="What I do. Choose a floor.">
            {floors.map((f, i) => (
              <button key={f.name} type="button" className="floor" aria-pressed={stop === i} onClick={() => setStop(i)}>
                <b aria-hidden="true">{floors.length - i}</b>
                <span><strong>{f.name}</strong><small>{f.detail}</small></span>
              </button>
            ))}
          </div>
          {ready && <p className="lift-hint">Pick a floor to ride there. Drag the building to turn it.</p>}
        </div>
      </div>
    </section>
  )
}
