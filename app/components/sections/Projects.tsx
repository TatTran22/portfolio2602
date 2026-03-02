import { useState } from "react";
import { useIntl } from "react-intl";
import { SectionWrapper } from "~/components/layout/SectionWrapper";
import { NeonCard } from "~/components/ui/NeonCard";
import { GlitchText } from "~/components/ui/GlitchText";
import { PixelButton } from "~/components/ui/PixelButton";

const PROJECT_COUNT = 9;
const FILTERS = ["all", "shopify", "backend", "fullstack"] as const;
type Filter = (typeof FILTERS)[number];

interface Project {
  title: string;
  description: string;
  category: string;
  stack: string[];
}

function useProjects(): Project[] {
  const intl = useIntl();
  const projects: Project[] = [];

  for (let i = 1; i <= PROJECT_COUNT; i++) {
    projects.push({
      title: intl.formatMessage({ id: `projects.${i}.title` }),
      description: intl.formatMessage({ id: `projects.${i}.description` }),
      category: intl.formatMessage({ id: `projects.${i}.category` }),
      stack: intl
        .formatMessage({ id: `projects.${i}.stack` })
        .split(","),
    });
  }

  return projects;
}

export function Projects() {
  const intl = useIntl();
  const projects = useProjects();
  const [filter, setFilter] = useState<Filter>("all");

  const filtered =
    filter === "all"
      ? projects
      : projects.filter((p) => p.category === filter);

  return (
    <SectionWrapper id="projects" background="bg-transparent">
      <h2 className="text-section-title neon-text-green mb-8 text-center">
        <GlitchText as="span" intensity="low">
          {intl.formatMessage({ id: "projects.title" })}
        </GlitchText>
      </h2>

      {/* Filters */}
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {FILTERS.map((f) => (
          <PixelButton
            key={f}
            variant={filter === f ? "primary" : "ghost"}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {intl.formatMessage({ id: `projects.filter.${f}` })}
          </PixelButton>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((project, i) => (
          <NeonCard
            key={i}
            variant={
              project.category === "shopify"
                ? "green"
                : project.category === "backend"
                  ? "cyan"
                  : "magenta"
            }
            tilt
          >
            <h3 className="font-display text-pixel-sm text-neon-green mb-3">
              {project.title}
            </h3>
            <p className="font-body text-vt-base text-text-muted mb-4">
              {project.description}
            </p>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="font-display text-pixel-xs px-2 py-1 border border-border-dim text-text-dim"
                >
                  {tech.trim()}
                </span>
              ))}
            </div>
          </NeonCard>
        ))}
      </div>
    </SectionWrapper>
  );
}
