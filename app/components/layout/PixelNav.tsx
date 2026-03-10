import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { useIntl } from 'react-intl';

const NAV_SECTIONS = [
  { id: 'hero', labelId: 'nav.home' },
  { id: 'about', labelId: 'nav.about' },
  { id: 'skills', labelId: 'nav.skills' },
  { id: 'projects', labelId: 'nav.projects' },
  { id: 'experience', labelId: 'nav.experience' },
  { id: 'contact', labelId: 'nav.contact' },
] as const;

export function PixelNav() {
  const intl = useIntl();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState('hero');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Track scroll position for border effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Track active section
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { threshold: 0.3, rootMargin: '-64px 0px 0px 0px' },
    );

    for (const section of NAV_SECTIONS) {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  // Determine if we're on a vi locale path
  const isViLocale = location.pathname.startsWith('/vi');
  const toolsPath = isViLocale ? '/vi/tools/qr-generator' : '/tools/qr-generator';
  const isOnToolsPage = location.pathname.includes('/tools/');

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setIsMenuOpen(false);
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 bg-bg-void/90 backdrop-blur-sm transition-all duration-300 ${
        isScrolled
          ? 'border-b-2 border-neon-green/20'
          : 'border-b-2 border-transparent'
      }`}
    >
      <div className='max-w-6xl mx-auto px-4 flex items-center justify-between h-14'>
        {/* Logo */}
        <button
          onClick={() => scrollTo('hero')}
          className='font-display text-pixel-sm neon-text-green cursor-pointer'
        >
          {'<TT />'}
        </button>

        {/* Desktop nav */}
        <ul className='hidden md:flex items-center gap-6'>
          {NAV_SECTIONS.map((section) => (
            <li key={section.id}>
              <button
                onClick={() => scrollTo(section.id)}
                className={`font-display text-pixel-xs uppercase transition-all duration-200 cursor-pointer ${
                  activeSection === section.id && !isOnToolsPage
                    ? 'neon-text-green'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {intl.formatMessage({ id: section.labelId })}
              </button>
            </li>
          ))}
          <li>
            <Link
              to={toolsPath}
              className={`font-display text-pixel-xs uppercase transition-all duration-200 ${
                isOnToolsPage ? 'neon-text-cyan' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              {intl.formatMessage({ id: 'nav.tools' })}
            </Link>
          </li>
        </ul>

        {/* Mobile hamburger */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className='md:hidden flex flex-col gap-1 cursor-pointer p-2'
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
        >
          <span
            className={`block w-5 h-[2px] bg-neon-green transition-all duration-200 ${
              isMenuOpen ? 'rotate-45 translate-y-[6px]' : ''
            }`}
          />
          <span
            className={`block w-5 h-[2px] bg-neon-green transition-all duration-200 ${
              isMenuOpen ? 'opacity-0' : ''
            }`}
          />
          <span
            className={`block w-5 h-[2px] bg-neon-green transition-all duration-200 ${
              isMenuOpen ? '-rotate-45 -translate-y-[6px]' : ''
            }`}
          />
        </button>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className='md:hidden bg-bg-void/95 border-t-2 border-neon-green/20 backdrop-blur-sm'>
          <ul className='flex flex-col p-4 gap-4'>
            {NAV_SECTIONS.map((section) => (
              <li key={section.id}>
                <button
                  onClick={() => scrollTo(section.id)}
                  className={`font-display text-pixel-xs uppercase cursor-pointer w-full text-left py-1 ${
                    activeSection === section.id && !isOnToolsPage
                      ? 'neon-text-green'
                      : 'text-text-muted'
                  }`}
                >
                  {intl.formatMessage({ id: section.labelId })}
                </button>
              </li>
            ))}
            <li>
              <Link
                to={toolsPath}
                onClick={() => setIsMenuOpen(false)}
                className={`font-display text-pixel-xs uppercase w-full text-left py-1 block ${
                  isOnToolsPage ? 'neon-text-cyan' : 'text-text-muted'
                }`}
              >
                {intl.formatMessage({ id: 'nav.tools' })}
              </Link>
            </li>
          </ul>
        </div>
      )}
    </nav>
  );
}
