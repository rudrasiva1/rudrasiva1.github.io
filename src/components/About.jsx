import { withCustomers } from '../data/content.js'
import { profile } from '../data/profile.js'
import { tilt } from './tilt.js'

export default function About() {
  return (
    <section id="about" className="band">
      <div className="wrap about">
        <div>
          <h2>I trained as a mechanical engineer, then moved into software. These days I use both.</h2>
          <div className="portrait" {...tilt}>
            {profile.photo ? (
              <img src={profile.photo} alt={profile.name} width="800" height="900" loading="lazy" />
            ) : (
              <p>[Your photo]</p>
            )}
          </div>
        </div>
        <div className="prose">
          <p>
            At work I build the Excel tools behind elevator estimates. I help with the estimates too:
            I read the specifications, chase down vendor pricing and flag anything that’s unclear
            before a quotation goes out. I can also read architectural drawings, plan a general
            layout and turn a 2D drawing into a 3D model.
          </p>
          <p>
            Outside work I build complete applications. Two restaurants run their orders on one of
            them. Another takes an elevator from first configuration to booked job, and it’s in
            production testing now. Earlier, I was a data analyst, working in SQL and Power BI with
            sales, inventory and purchasing data.
          </p>
          <p>
            I enjoy the practical side most: finding out why a task takes so long, then fixing it.
            Sometimes the answer is a web app. Sometimes it’s just a better spreadsheet.
          </p>
        </div>
      </div>
      <div className="wrap customers">
        <h2>How I work with customers</h2>
        <ul>
          {withCustomers.map(([title, text]) => (
            <li key={title}><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ul>
      </div>
    </section>
  )
}
