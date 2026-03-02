import { useIntl } from "react-intl";
import { SectionWrapper } from "~/components/layout/SectionWrapper";
import {
  TerminalWindow,
} from "~/components/layout/TerminalWindow";
import { ContactForm } from "~/components/ContactForm";
import { GlitchText } from "~/components/ui/GlitchText";

export function Contact() {
  const intl = useIntl();

  return (
    <SectionWrapper id="contact" background="bg-bg-dark/70">
      <h2 className="text-section-title neon-text-green mb-6 text-center">
        <GlitchText as="span" intensity="low">
          {intl.formatMessage({ id: "contact.title" })}
        </GlitchText>
      </h2>

      <p className="text-body-retro text-text-muted text-center mb-10">
        {intl.formatMessage({ id: "contact.intro" })}
      </p>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Contact info */}
        <div className="space-y-6">
          <div className="space-y-4">
            <ContactInfoItem
              icon="📧"
              label="Email"
              value={intl.formatMessage({ id: "contact.email" })}
              href={`mailto:${intl.formatMessage({ id: "contact.email" })}`}
            />
            <ContactInfoItem
              icon="🐙"
              label="GitHub"
              value={intl.formatMessage({ id: "contact.github" })}
              href={`https://github.com/${intl.formatMessage({ id: "contact.github" })}`}
            />
            <ContactInfoItem
              icon="💬"
              label="Skype"
              value={intl.formatMessage({ id: "contact.skype" })}
              href={`skype:${intl.formatMessage({ id: "contact.skype" })}?chat`}
            />
          </div>
        </div>

        {/* Form in terminal */}
        <TerminalWindow title="send-message.sh">
          <ContactForm />
        </TerminalWindow>
      </div>
    </SectionWrapper>
  );
}

function ContactInfoItem({
  icon,
  label,
  value,
  href,
}: {
  icon: string;
  label: string;
  value: string;
  href: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 border-2 border-border-dim hover:border-neon-green/50 transition-colors group"
    >
      <span className="text-xl" aria-hidden="true">
        {icon}
      </span>
      <div>
        <div className="font-display text-pixel-xs text-text-dim uppercase">
          {label}
        </div>
        <div className="font-body text-vt-base text-neon-green group-hover:neon-text-green transition-all">
          {value}
        </div>
      </div>
    </a>
  );
}
