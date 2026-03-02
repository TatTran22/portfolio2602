import { useIntl } from 'react-intl';
import { SectionWrapper } from '~/components/layout/SectionWrapper';
import { TerminalWindow } from '~/components/layout/TerminalWindow';
import { ContactForm } from '~/components/ContactForm';
import { GlitchText } from '~/components/ui/GlitchText';
import { EmailIcon, GithubIcon, WhatsappIcon } from '~/components/ui/Icons';

export function Contact() {
  const intl = useIntl();

  return (
    <SectionWrapper id='contact' background='bg-bg-dark/70'>
      <h2 className='text-section-title neon-text-green mb-6 text-center'>
        <GlitchText as='span' intensity='low'>
          {intl.formatMessage({ id: 'contact.title' })}
        </GlitchText>
      </h2>

      <p className='text-body-retro text-text-muted text-center mb-10'>
        {intl.formatMessage({ id: 'contact.intro' })}
      </p>

      <div className='grid md:grid-cols-2 gap-8 max-w-4xl mx-auto'>
        {/* Contact info */}
        <div className='space-y-6'>
          <div className='space-y-4'>
            <ContactInfoItem
              icon={<EmailIcon className='w-6 h-6' />}
              label='Email'
              value={intl.formatMessage({ id: 'contact.email' })}
              href={`mailto:${intl.formatMessage({ id: 'contact.email' })}`}
            />
            <ContactInfoItem
              icon={<GithubIcon className='w-6 h-6' />}
              label='GitHub'
              value={intl.formatMessage({ id: 'contact.github' })}
              href={`https://github.com/${intl.formatMessage({ id: 'contact.github' })}`}
            />
            <ContactInfoItem
              icon={<WhatsappIcon className='w-6 h-6' />}
              label='WhatsApp'
              value='+84985876595'
              href='https://wa.me/84985876595'
            />
          </div>
        </div>

        {/* Form in terminal */}
        <TerminalWindow title='send-message.sh'>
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
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
}) {
  return (
    <a
      href={href}
      target='_blank'
      rel='noopener noreferrer'
      className='flex items-center gap-3 p-3 border-2 border-border-dim hover:border-neon-green/50 transition-colors group'
    >
      <span
        className='text-xl flex-shrink-0 text-text-muted group-hover:text-neon-green transition-colors'
        aria-hidden='true'
      >
        {icon}
      </span>
      <div>
        <div className='font-display text-pixel-xs text-text-dim uppercase'>
          {label}
        </div>
        <div className='font-body text-vt-base text-neon-green group-hover:neon-text-green transition-all'>
          {value}
        </div>
      </div>
    </a>
  );
}
