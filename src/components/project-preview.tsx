import type { Project } from "@/data/projects";
import { ProjectScreenshot } from "./project-screenshot";
import { ProjectVideo } from "./project-video";

export function ProjectPreview({ project }: { project: Project }) {
  if (project.youtubeId) return <div className="project-preview">
    <div className="preview-bar"><span className={project.placement ? "preview-placement" : undefined}>{project.placement ?? project.title}</span><span>Demo recording</span></div>
    <div className="preview-capture preview-video"><ProjectVideo id={project.youtubeId} title={project.title} /></div>
  </div>;
  const image = project.preview ?? project.images[0];
  if (!image) return <div className={`project-preview preview-${project.slug}`}>
    <div className="preview-bar"><span className={project.placement ? "preview-placement" : undefined}>{project.placement ?? project.title}</span><span>Overview</span></div>
    <div className="preview-capture preview-text"><strong>{project.title}</strong><span>{project.subtitle}</span></div>
  </div>;
  const kind = image.kind ?? (project.recordingUrl ? "recording" : "screenshot");
  return <div className={`project-preview preview-${project.slug}`}>
    <div className="preview-bar"><span className={project.placement ? "preview-placement" : undefined}>{project.placement ?? image.label.replace(/ · recording still$/, "")}</span><span>{kind === "recording" ? "Recording still" : kind === "illustration" ? "Illustration" : "Screenshot"}</span></div>
    <div className="preview-capture"><ProjectScreenshot image={image} /></div>
  </div>;
}
