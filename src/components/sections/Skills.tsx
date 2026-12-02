import { useState } from "react";
import { profile, type SkillCategory } from "../../data/profile";
import { Reveal } from "../ui/Reveal";
import { getStaggerDelay } from "../../lib/motion";

type FilterValue = "all" | SkillCategory;

const FILTER_OPTIONS: ReadonlyArray<{ value: FilterValue; label: string }> = [
  { value: "all", label: "All" },
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "tools", label: "Tools" },
  { value: "other", label: "Game & Other" },
];

function TechLogo({ name }: { name: string }) {
  const key = name.toLowerCase();

  if (key.includes("react")) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
      </svg>
    );
  }

  if (key.includes("typescript") || key === "ts") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <text x="12" y="15.2" textAnchor="middle" fill="currentColor" stroke="none" fontSize="8.5" fontWeight="700" fontFamily="monospace">
          TS
        </text>
      </svg>
    );
  }

  if (key.includes("javascript") || key === "js") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <text x="12" y="15.2" textAnchor="middle" fill="currentColor" stroke="none" fontSize="8.5" fontWeight="700" fontFamily="monospace">
          JS
        </text>
      </svg>
    );
  }

  if (key.includes("html")) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m8 9-3 3 3 3" />
        <path d="m16 9 3 3-3 3" />
        <path d="m13 7-2 10" />
      </svg>
    );
  }

  if (key.includes("css") || key.includes("tailwind")) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 10c1.5-2.5 3.5-3.5 6-2 2 1.2 3.5 1 5.5-1.5" />
        <path d="M7.5 15c1.5-2.5 3.5-3.5 6-2 2 1.2 3.5 1 5.5-1.5" />
      </svg>
    );
  }

  if (key.includes("node")) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2.5 20.2 7.2v9.6L12 21.5 3.8 16.8V7.2L12 2.5Z" />
        <circle cx="12" cy="12" r="2.2" />
      </svg>
    );
  }

  if (key.includes("sql") || key.includes("postgres") || key.includes("mysql") || key.includes("sqlite") || key.includes("database")) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <ellipse cx="12" cy="6" rx="7.5" ry="3" />
        <path d="M4.5 6v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6" />
        <path d="M4.5 12v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-6" />
      </svg>
    );
  }

  if (key.includes("python")) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 4h5a3 3 0 0 1 3 3v3H9a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1Z" />
        <path d="M16 20h-5a3 3 0 0 1-3-3v-3h7a2 2 0 0 1 2 2v3a1 1 0 0 1-1 1Z" />
        <circle cx="10.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        <circle cx="13.5" cy="17.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (key.includes("java") && !key.includes("script")) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 10h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-5Z" />
        <path d="M16 11h2.5a2 2 0 0 1 0 4H16" />
        <path d="M8 6.5c0-1 1-1.5 1-2.5M12 6.5c0-1 1-1.5 1-2.5" />
      </svg>
    );
  }

  if (key.includes("luau") || key.includes("lua")) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="11.5" cy="12.5" r="7.5" />
        <circle cx="18.5" cy="5.5" r="2.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (key.includes("c++") || key.includes("cpp")) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <path d="M11 8.5a4.5 4.5 0 1 0 0 7" />
        <path d="M14.5 12h3M16 10.5v3M18.5 12h3M20 10.5v3" />
      </svg>
    );
  }

  if (key === "c" || key.includes(" c ")) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M17 7.5a6.5 6.5 0 1 0 0 9" />
      </svg>
    );
  }

  if (key.includes("git")) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M12 3 21 12 12 21 3 12 12 3Z" />
        <circle cx="12" cy="8.5" r="1.4" />
        <circle cx="12" cy="15.5" r="1.4" />
        <circle cx="15.5" cy="12" r="1.4" />
        <path d="M12 10v4M13.2 10.8l1.2 1.2" />
      </svg>
    );
  }

  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="m9 10 2.5 2L9 14M13 14h3" />
    </svg>
  );
}

export function Skills() {
  const { skills } = profile;
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");

  const filteredSkills =
    activeFilter === "all"
      ? skills
      : skills.filter((skill) => skill.category === activeFilter);

  return (
    <section id="skills" className="section-block">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <h2 className="section-title">Skills & Tools</h2>
            <p className="section-subtitle">
              Technologies and tools commonly used to build and test projects.
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="skill-filter-bar" role="tablist" aria-label="Filter skills by category">
            {FILTER_OPTIONS.map((option) => {
              const isSelected = activeFilter === option.value;
              const count =
                option.value === "all"
                  ? skills.length
                  : skills.filter((item) => item.category === option.value).length;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`filter-pill ${isSelected ? "is-active" : ""}`}
                  onClick={() => setActiveFilter(option.value)}
                >
                  <span>{option.label}</span>
                  <span className="filter-count">{count}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <div key={activeFilter} className="skills-grid skills-grid-enter">
          {filteredSkills.map((skill, index) => (
            <Reveal
              key={skill.name}
              direction="up"
              delayMs={getStaggerDelay(index)}
            >
              <article className="skill-card">
                <div className="skill-top">
                  <div className="skill-title-wrap">
                    <span className="skill-logo" aria-hidden="true">
                      <TechLogo name={skill.name} />
                    </span>
                    <span className="skill-name">{skill.name}</span>
                  </div>
                  <span className="skill-level">{skill.level}</span>
                </div>
                <span className="skill-category">{skill.category}</span>
                {skill.note && <p className="skill-note">{skill.note}</p>}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}