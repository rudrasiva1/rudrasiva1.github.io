import Screenshots from './Screenshots.jsx'

export default function Project({ project, tone = '', live = false, link, children }) {
  return (
    <article className={`project ${tone}`}>
      <div className="wrap project-grid">
        <div className="project-copy">
          <h3>{project.title}</h3>
          <p className={live ? 'status live' : 'status'}>{project.status}</p>
          <p className="intro">{project.intro}</p>
          {link && <a className="button" href={link}>Visit the ordering site</a>}
        </div>
        <div className="demo">{children}</div>
        <div className="project-facts">
          <ul>{project.features.map((f) => <li key={f}>{f}</li>)}</ul>
          <p><strong>Built with</strong> {project.tech}</p>
        </div>
        {project.shots?.length > 0 && <Screenshots shots={project.shots} />}
      </div>
    </article>
  )
}
