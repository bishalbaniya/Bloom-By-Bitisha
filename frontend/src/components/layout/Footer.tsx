import SocialLinks from '../common/SocialLinks';
import { siteConfig } from '../../lib/config';

export default function Footer() {
  return (
    <footer className="border-t border-rose/15 bg-gradient-to-b from-blush/50 to-cream dark:border-rose/20 dark:from-nightSurface dark:to-night">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-6 py-14 text-center">
        <p className="max-w-sm font-serif text-2xl italic leading-snug text-plum dark:text-nightText">
          Made with little things
          <br />&amp; lots of love.
        </p>
        <p className="font-serif text-xl text-plum dark:text-nightText">Bloom by Bitisha</p>
        <SocialLinks className="gap-3" iconSize={18} />
        <p className="text-xs text-plum/70 dark:text-nightMuted">
          © {new Date().getFullYear()} {siteConfig.name}. Made by hand, with heart.
        </p>
      </div>
    </footer>
  );
}