import type { Project } from "@/data/projects";

export function ProjectTechnicalDetails({ project }: { project: Project }) {
  return <>
    {project.technicalSections?.map(section => <section key={section.title}>
      <h2>{section.title}</h2>
      <p>{section.body}</p>
    </section>)}
    {project.benchmark && <section>
      <h2>Recorded benchmark results</h2>
      <p>{project.benchmark.context}</p>
      <div className="benchmark-table-wrap">
        <table className="benchmark-table">
          <caption>Baseline and optimized evidence-checking runs</caption>
          <thead><tr><th scope="col">Metric</th><th scope="col">Baseline</th><th scope="col">Optimized</th></tr></thead>
          <tbody>{project.benchmark.rows.map(row => <tr key={row.metric}>
            <th scope="row">{row.metric}</th><td>{row.before}</td><td>{row.after}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p>{project.benchmark.note}</p>
      {project.devpostUrl && <p><a className="text-link" href={project.devpostUrl} target="_blank" rel="noopener noreferrer">Source: project write-up and benchmark slides on Devpost &#8599;</a></p>}
    </section>}
  </>;
}
