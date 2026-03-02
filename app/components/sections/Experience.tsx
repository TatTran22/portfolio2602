import { useIntl } from "react-intl";
import { SectionWrapper } from "~/components/layout/SectionWrapper";
import { TimelinePixel } from "~/components/TimelinePixel";
import { GlitchText } from "~/components/ui/GlitchText";
import { NeonCard } from "~/components/ui/NeonCard";

export function Experience() {
  const intl = useIntl();

  const workEntries = [
    {
      date: intl.formatMessage({ id: "experience.1.date" }),
      title: intl.formatMessage({ id: "experience.1.title" }),
      subtitle: intl.formatMessage({ id: "experience.1.subtitle" }),
      description: (
        <ul className="list-none space-y-1">
          <li className="before:content-['▸'] before:text-neon-green before:mr-2">
            {intl.formatMessage({ id: "experience.1.desc.1" })}
          </li>
          <li className="before:content-['▸'] before:text-neon-green before:mr-2">
            {intl.formatMessage({ id: "experience.1.desc.2" })}
          </li>
          <li className="before:content-['▸'] before:text-neon-green before:mr-2">
            {intl.formatMessage({ id: "experience.1.desc.3" })}
          </li>
          <li className="before:content-['▸'] before:text-neon-green before:mr-2">
            {intl.formatMessage({ id: "experience.1.desc.4" })}
          </li>
        </ul>
      ),
    },
    {
      date: intl.formatMessage({ id: "experience.2.date" }),
      title: intl.formatMessage({ id: "experience.2.title" }),
      subtitle: intl.formatMessage({ id: "experience.2.subtitle" }),
      description: (
        <ul className="list-none space-y-1">
          <li className="before:content-['▸'] before:text-neon-green before:mr-2">
            {intl.formatMessage({ id: "experience.2.desc.1" })}
          </li>
          <li className="before:content-['▸'] before:text-neon-green before:mr-2">
            {intl.formatMessage({ id: "experience.2.desc.2" })}
          </li>
          <li className="before:content-['▸'] before:text-neon-green before:mr-2">
            {intl.formatMessage({ id: "experience.2.desc.3" })}
          </li>
        </ul>
      ),
    },
  ];

  return (
    <SectionWrapper id="experience" background="bg-bg-void/80">
      <h2 className="text-section-title neon-text-green mb-12 text-center">
        <GlitchText as="span" intensity="low">
          {intl.formatMessage({ id: "experience.title" })}
        </GlitchText>
      </h2>

      <div className="mb-12">
        <TimelinePixel entries={workEntries} />
      </div>

      {/* Education */}
      <div className="mt-12">
        <h3 className="font-display text-pixel-sm neon-text-cyan mb-6 text-center uppercase">
          {intl.formatMessage({ id: "experience.education.title" })}
        </h3>
        <NeonCard variant="cyan" className="max-w-2xl mx-auto">
          <h4 className="font-display text-pixel-xs text-neon-cyan mb-2">
            {intl.formatMessage({ id: "experience.education.school" })}
          </h4>
          <p className="font-body text-vt-base text-text-primary mb-3">
            {intl.formatMessage({ id: "experience.education.degree" })}
          </p>
          <ul className="space-y-1 font-body text-vt-sm text-text-muted">
            <li className="before:content-['🏆'] before:mr-2">
              {intl.formatMessage({ id: "experience.education.prize1" })}
            </li>
            <li className="before:content-['🥈'] before:mr-2">
              {intl.formatMessage({ id: "experience.education.prize2" })}
            </li>
          </ul>
        </NeonCard>
      </div>
    </SectionWrapper>
  );
}
