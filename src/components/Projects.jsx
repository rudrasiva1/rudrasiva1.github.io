import { projects } from '../data/content.js'
import { profile } from '../data/profile.js'
import Project from './Project.jsx'
import ConfiguratorDemo from './ConfiguratorDemo.jsx'
import PizzaDemo from './PizzaDemo.jsx'
import SheetDemo from './SheetDemo.jsx'

export default function Projects() {
  return (
    <section id="projects" className="projects">
      <div className="wrap projects-head">
        <h2>Projects</h2>
        <p>
          Each one comes with something to try. The data in these examples is made up, so you won’t see
          any customer, employer or estimating information.
        </p>
      </div>
      <Project project={projects.cpq} tone="wide"><ConfiguratorDemo /></Project>
      <Project project={projects.jumbo} tone="deep wide" live link={profile.jumboUrl}><PizzaDemo /></Project>
      <Project project={projects.excel}><SheetDemo /></Project>
    </section>
  )
}
