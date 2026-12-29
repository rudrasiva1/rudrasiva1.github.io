import { certifications, education } from '../data/content.js'

export default function Education() {
  return (
    <section id="education" className="band">
      <div className="wrap learning">
        <div>
          <h2>Education</h2>
          <ul className="records">
            {education.map(([name, school, dates]) => (
              <li key={name}><strong>{name}</strong><span>{school}</span><span>{dates}</span></li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Certifications and learning</h2>
          <ul className="records">
            {certifications.map(([name, by]) => (
              <li key={name}><strong>{name}</strong>{by && <span>{by}</span>}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
