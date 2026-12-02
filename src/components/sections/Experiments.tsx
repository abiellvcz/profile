import { useState } from "react";
import { profile } from "../../data/profile";
import { Reveal } from "../ui/Reveal";
import { getStaggerDelay } from "../../lib/motion";

function resolvePublicPath(path?: string): string {
  if (!path) return "";
  if (/^(https?:\/\/|data:|blob:)/i.test(path)) return path;
  const cleanPath = path.replace(/^\/+/, "");
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}

function ExperimentCard({
  item,
  index,
}: {
  item: (typeof profile.experiments)[number];
  index: number;
}) {
  const [imgError, setImgError] = useState(false);
  const imageSrc = resolvePublicPath(item.image);
  const targetUrl = item.url?.trim();
  const isExternal = targetUrl ? /^https?:\/\//i.test(targetUrl) : false;
  const indexLabel = String(index + 1).padStart(2, "0");

  return (
    <article className="experiment-card">
      <div className="experiment-media">
        {imageSrc && !imgError ? (
          <img
            src={imageSrc}
            alt={item.title}
            className="experiment-image"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="experiment-thumb-fallback" aria-hidden="true">
            <span>{item.title.slice(0, 2).toUpperCase()}</span>
          </div>
        )}
      </div>

      <div className="experiment-body">
        <div className="experiment-meta-row">
          <span className="experiment-index" aria-hidden="true">
            {indexLabel}
          </span>
          <span className="experiment-status">{item.status}</span>
        </div>

        <h3 className="experiment-title">{item.title}</h3>
        <p className="experiment-desc">{item.description}</p>

        {targetUrl && (
          <a
            href={targetUrl}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="experiment-link"
          >
            <span>{item.urlLabel || "Open Live"}</span>
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </article>
  );
}

export function Experiments() {
  const { experiments } = profile;

  return (
    <section id="experiments" className="section-block">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <h2 className="section-title">Project History</h2>
            <p className="section-subtitle">
              Project history and things being built along the way.
            </p>
          </div>
        </Reveal>

        <div className="experiments-grid">
          {experiments.map((item, index) => (
            <Reveal
              key={item.id}
              direction="up"
              delayMs={getStaggerDelay(index)}
            >
              <ExperimentCard item={item} index={index} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}