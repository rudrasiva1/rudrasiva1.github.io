import { experience } from '../data/content.js'

export default function Experience() {
  return (
    <section id="experience" className="band steel">
      <div className="wrap">
        <h2>Professional experience</h2>
        <ol className="jobs">
          {experience.map((job) => (
            <li key={job.company} className="job">
              <div className="job-when">
                <strong>{job.dates}</strong>
                {job.place && <span>{job.place}</span>}
              </div>
              <div>
                <h3>{job.role}</h3>
                <p className="company">{job.link ? <a href={job.link}>{job.company}</a> : job.company}</p>
                {job.note && <p className="job-note">{job.note}</p>}
                {job.points.length > 1 ? (
                  <ul>{job.points.map((p) => <li key={p}>{p}</li>)}</ul>
                ) : (
                  <p>{job.points[0]}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
