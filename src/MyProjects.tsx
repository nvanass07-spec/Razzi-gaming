
import './MyProjects.css';

export type ProjectItem = {
  id: number;
  name: string;
  image: string;
  link: string;
  description: string;
  section: string;
};

type Props = {
  projects: ProjectItem[];
  eyebrow: string;
  heading: string;
  description: string;
  visitText: string;
};

export default function MyProjects({
  projects,
  eyebrow,
  heading,
  description,
  visitText,
}: Props) {
  const openProject = (link: string) => {
    if (!link) return;
    window.open(link, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="projects" className="my-projects-section">
      <div className="my-projects-heading">
        <div>
          <span className="my-projects-eyebrow">
            <span className="projects-live-dot" />
            {eyebrow}
          </span>
          <h2>{heading}</h2>
        </div>

        <p>{description}</p>
      </div>

      {projects.length > 0 ? (
        <div className="my-projects-grid">
          {projects.map((project, index) => (
            <article
              className={`my-project-card ${project.link ? 'my-project-clickable' : ''}`}
              key={project.id}
              onClick={() => openProject(project.link)}
              onKeyDown={(event) => {
                if (project.link && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault();
                  openProject(project.link);
                }
              }}
              role={project.link ? 'link' : undefined}
              tabIndex={project.link ? 0 : undefined}
              aria-label={project.link ? `Open ${project.name} project` : undefined}
              style={{ cursor: project.link ? 'pointer' : 'default' }}
            >
              <div className="my-project-image">
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.name}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="my-project-placeholder">
                    <span>RAZZI21</span>
                    <strong>{String(index + 1).padStart(2, '0')}</strong>
                  </div>
                )}

                <span className="my-project-number">
                  PROJECT / {String(index + 1).padStart(2, '0')}
                </span>

                {project.link && (
                  <span className="my-project-image-action">
                    VIEW PROJECT ↗
                  </span>
                )}
              </div>

              <div className="my-project-info">
                <div className="my-project-title-row">
                  <h3>{project.name}</h3>
                  <span className="my-project-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <p>{project.description}</p>

                <div className="my-project-bottom">
                  <span className="my-project-type">
                    DIGITAL PROJECT
                  </span>

                  {project.link ? (
                    <span className="my-project-link">
                      {visitText} <span>↗</span>
                    </span>
                  ) : (
                    <span className="my-project-coming">
                      COMING SOON
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="my-projects-empty">
          <span>✳</span>
          <h3>NEW PROJECTS COMING SOON</h3>
          <p>I'm working on something interesting.</p>
        </div>
      )}

      <div className="my-projects-footer">
        <span>RAZZI21 — SELECTED WORK</span>
        <span>{String(projects.length).padStart(2, '0')} PROJECTS</span>
      </div>
    </section>
  );
}
