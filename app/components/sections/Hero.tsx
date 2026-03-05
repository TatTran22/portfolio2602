import { useIntl } from 'react-intl';
import { useTypingCycle } from '~/hooks/useTypingCycle';
import { GlitchText } from '~/components/ui/GlitchText';
import { PixelButton } from '~/components/ui/PixelButton';

export function Hero() {
  const intl = useIntl();

  const roles = [
    intl.formatMessage({ id: 'hero.role.1' }),
    intl.formatMessage({ id: 'hero.role.2' }),
    intl.formatMessage({ id: 'hero.role.3' }),
    intl.formatMessage({ id: 'hero.role.4' }),
  ];

  const { displayText } = useTypingCycle(roles, {
    typeSpeed: 60,
    deleteSpeed: 30,
    pauseDuration: 2500,
  });

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id='hero'
      data-section='hero'
      className='relative min-h-screen flex flex-col items-center justify-center px-4 bg-transparent'
    >
      <div className='text-center max-w-4xl mx-auto'>
        {/* Greeting */}
        <p className='font-body text-vt-xl text-text-muted mb-4'>
          {intl.formatMessage({ id: 'hero.greeting' })}
        </p>

        {/* Name */}
        <h1 className='text-hero-display neon-text-green-bright mb-6'>
          <GlitchText as='span' intensity='low'>
            {intl.formatMessage({ id: 'hero.name' })}
          </GlitchText>
        </h1>

        {/* Typing roles */}
        <div className='h-12 md:h-16 flex items-center justify-center mb-10 w-full'>
          <p className='font-body text-vt-xl md:text-vt-2xl text-neon-cyan'>
            <span>{displayText}</span>
            <span className='typing-cursor' />
          </p>
        </div>

        {/* CTAs */}
        <div className='flex flex-col sm:flex-row gap-4 justify-center items-center'>
          <PixelButton
            variant='primary'
            size='lg'
            className='w-fit'
            onClick={() => scrollTo('about')}
          >
            {intl.formatMessage({ id: 'hero.cta.about' })}
          </PixelButton>
          <PixelButton
            variant='secondary'
            size='lg'
            className='w-fit'
            onClick={() => scrollTo('contact')}
          >
            {intl.formatMessage({ id: 'hero.cta.contact' })}
          </PixelButton>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className='absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-[scroll-indicator_2s_ease-in-out_infinite]'>
        <span className='font-display text-pixel-xs text-text-dim uppercase'>
          {intl.formatMessage({ id: 'hero.scroll' })}
        </span>
        <span className='text-neon-green text-lg' aria-hidden='true'>
          ▼
        </span>
      </div>
    </section>
  );
}
