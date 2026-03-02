import { useIntl } from 'react-intl';
import { SectionWrapper } from '~/components/layout/SectionWrapper';
import {
  TerminalWindow,
  TerminalLine,
} from '~/components/layout/TerminalWindow';
import { AchievementBadge } from '~/components/ui/AchievementBadge';
import { GlitchText } from '~/components/ui/GlitchText';
import {
  ClockIcon,
  FolderIcon,
  UsersIcon,
  DiamondIcon,
} from '~/components/ui/Icons';

export function About() {
  const intl = useIntl();

  return (
    <SectionWrapper id='about' background='bg-bg-void/80'>
      {/* Section title */}
      <h2 className='text-section-title neon-text-green mb-12 text-center'>
        <GlitchText as='span' intensity='low'>
          {intl.formatMessage({ id: 'about.title' })}
        </GlitchText>
      </h2>

      <div className='grid md:grid-cols-2 gap-8 lg:gap-12'>
        {/* Bio */}
        <div className='space-y-4'>
          <p className='text-body-retro text-text-primary'>
            {intl.formatMessage({ id: 'about.bio.1' })}
          </p>
          <p className='text-body-retro text-text-primary'>
            {intl.formatMessage({ id: 'about.bio.2' })}
          </p>
          <p className='text-body-retro text-text-muted italic'>
            {intl.formatMessage({ id: 'about.bio.3' })}
          </p>

          {/* Achievement badges */}
          <div className='flex flex-wrap gap-2 pt-4'>
            <AchievementBadge
              icon={<ClockIcon className='w-6 h-6' />}
              label={intl.formatMessage({ id: 'about.achievement.years' })}
            />
            <AchievementBadge
              icon={<FolderIcon className='w-6 h-6' />}
              label={intl.formatMessage({ id: 'about.achievement.projects' })}
            />
            <AchievementBadge
              icon={<UsersIcon className='w-6 h-6' />}
              label={intl.formatMessage({ id: 'about.achievement.lead' })}
            />
            <AchievementBadge
              icon={<DiamondIcon className='w-6 h-6' />}
              label={intl.formatMessage({ id: 'about.achievement.shopify' })}
            />
          </div>
        </div>

        {/* Terminal */}
        <TerminalWindow title='about-me.sh'>
          <TerminalLine
            command='whoami'
            output={intl.formatMessage({ id: 'about.terminal.whoami' })}
          />
          <TerminalLine
            command='cat location.txt'
            output={intl.formatMessage({ id: 'about.terminal.location' })}
          />
          <TerminalLine
            command='cat stack.txt'
            output={intl.formatMessage({ id: 'about.terminal.stack' })}
          />
          <TerminalLine
            command='echo $STATUS'
            output={
              <span className='text-neon-green'>
                {intl.formatMessage({ id: 'about.terminal.status' })}
              </span>
            }
          />
        </TerminalWindow>
      </div>
    </SectionWrapper>
  );
}
