import { skills } from '../data/content.js'

export default function Skills() {
  return (
    <section id="skills" className="band steel">
      <div className="wrap">
        <h2>Skills</h2>
        <dl className="skills">
          {skills.map(([group, list]) => (
            <div key={group}>
              <dt>{group}</dt>
              <dd><ul>{list.map((s) => <li key={s}>{s}</li>)}</ul></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
