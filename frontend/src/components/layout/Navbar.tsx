import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import SocialLinks from '../common/SocialLinks';
import { useTheme } from '../../lib/theme';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navClasses = scrolled
    ? 'bg-cream/65 backdrop-blur-xl border-b border-white/40 shadow-[0_6px_30px_-18px_rgba(75,48,69,0.35)] supports-[backdrop-filter]:bg-cream/60 dark:bg-night/65 dark:border-nightText/10'
    : 'bg-transparent';

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${navClasses}`}>
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8" aria-label="Main">
        <a href="#top" className="group leading-none">
          <span className="font-serif text-xl tracking-wide text-plum dark:text-nightText sm:text-2xl">Bloom</span>
          <span className="block text-[10px] uppercase tracking-[0.28em] text-plum/75 group-hover:text-roseDeep transition-colors dark:text-nightMuted">
            by Bitisha
          </span>
        </a>

        <a href="#collection" className="hidden rounded-full px-4 py-2 text-sm text-plum/80 transition-colors hover:text-roseDeep dark:text-nightMuted md:block">
          Explore
        </a>

        <div className="flex items-center gap-12">
          <SocialLinks className="gap-1.5 sm:gap-2" iconSize={16} />
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-plum/20 text-plum/75 transition-colors hover:border-roseDeep hover:text-roseDeep dark:border-rose/30 dark:text-nightText dark:hover:text-roseLight"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </nav>
    </header>
  );
}