import { useIntl } from "react-intl";
import { SectionWrapper } from "~/components/layout/SectionWrapper";
import { NeonCard } from "~/components/ui/NeonCard";
import { SkillBar } from "~/components/ui/SkillBar";
import { GlitchText } from "~/components/ui/GlitchText";

type ColorVariant = "green" | "cyan" | "magenta";

interface SkillCategory {
  titleId: string;
  variant: ColorVariant;
  skills: Array<{ labelId: string; level: number }>;
}

const SKILL_CATEGORIES: SkillCategory[] = [
  {
    titleId: "skills.frontend",
    variant: "cyan",
    skills: [
      { labelId: "skills.frontend.react", level: 90 },
      { labelId: "skills.frontend.vue", level: 70 },
      { labelId: "skills.frontend.typescript", level: 88 },
      { labelId: "skills.frontend.tailwind", level: 92 },
      { labelId: "skills.frontend.liquid", level: 85 },
    ],
  },
  {
    titleId: "skills.backend",
    variant: "green",
    skills: [
      { labelId: "skills.backend.laravel", level: 95 },
      { labelId: "skills.backend.go", level: 80 },
      { labelId: "skills.backend.node", level: 75 },
      { labelId: "skills.backend.rest", level: 92 },
    ],
  },
  {
    titleId: "skills.database",
    variant: "green",
    skills: [
      { labelId: "skills.database.mysql", level: 95 },
      { labelId: "skills.database.postgresql", level: 75 },
      { labelId: "skills.database.optimization", level: 90 },
    ],
  },
  {
    titleId: "skills.ecommerce",
    variant: "magenta",
    skills: [
      { labelId: "skills.ecommerce.apps", level: 95 },
      { labelId: "skills.ecommerce.functions", level: 90 },
      { labelId: "skills.ecommerce.flow", level: 85 },
      { labelId: "skills.ecommerce.shopline", level: 80 },
    ],
  },
  {
    titleId: "skills.devops",
    variant: "cyan",
    skills: [
      { labelId: "skills.devops.docker", level: 82 },
      { labelId: "skills.devops.cicd", level: 85 },
      { labelId: "skills.devops.aws", level: 75 },
      { labelId: "skills.devops.nginx", level: 78 },
    ],
  },
  {
    titleId: "skills.datascience",
    variant: "magenta",
    skills: [
      { labelId: "skills.datascience.python", level: 70 },
      { labelId: "skills.datascience.ml", level: 60 },
      { labelId: "skills.datascience.viz", level: 65 },
    ],
  },
];

export function Skills() {
  const intl = useIntl();

  return (
    <SectionWrapper id="skills" background="bg-bg-dark/70">
      <h2 className="text-section-title neon-text-cyan mb-12 text-center">
        <GlitchText as="span" intensity="low">
          {intl.formatMessage({ id: "skills.title" })}
        </GlitchText>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SKILL_CATEGORIES.map((category) => (
          <NeonCard key={category.titleId} variant={category.variant}>
            <h3 className="font-display text-pixel-sm text-text-primary mb-4 uppercase">
              {intl.formatMessage({ id: category.titleId })}
            </h3>
            <div className="space-y-3">
              {category.skills.map((skill) => (
                <SkillBar
                  key={skill.labelId}
                  label={intl.formatMessage({ id: skill.labelId })}
                  level={skill.level}
                  color={category.variant}
                />
              ))}
            </div>
          </NeonCard>
        ))}
      </div>
    </SectionWrapper>
  );
}
