import { LanguageSwitcher } from '~/components/language-switcher';
import { useIntl } from 'react-intl';

export function PixelFooter() {
  const intl = useIntl();
  const year = new Date().getFullYear();

  return (
    <footer className='border-t-2 border-border-dim mt-16 py-8'>
      <div className='max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4'>
        {/* Copyright */}
        <p className='font-display text-pixel-xs text-text-dim'>
          © {year} {intl.formatMessage({ id: 'footer.copyright' })}
        </p>

        {/* Language switcher */}
        <LanguageSwitcher />
      </div>
    </footer>
  );
}
