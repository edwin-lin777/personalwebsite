export function ProjectVideo({ id, title }: { id: string; title: string }) {
  return <iframe
    className="project-video"
    src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
    title={`${title} demo recording`}
    width="560"
    height="315"
    loading="lazy"
    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
    referrerPolicy="strict-origin-when-cross-origin"
    allowFullScreen
  />;
}
