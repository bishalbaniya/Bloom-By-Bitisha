import { siteConfig, getWhatsappLink } from '../../lib/config';
import { InstagramIcon, FacebookIcon, TikTokIcon, WhatsAppIcon } from './BrandIcons';

const links = [
  { name: 'Instagram', href: siteConfig.socialLinks.instagram, Icon: InstagramIcon },
  { name: 'Facebook', href: siteConfig.socialLinks.facebook, Icon: FacebookIcon },
  { name: 'TikTok', href: siteConfig.socialLinks.tiktok, Icon: TikTokIcon },
];

export default function SocialLinks({
  className = '',
  iconSize = 18,
  light = false,
}: {
  className?: string;
  iconSize?: number;
  light?: boolean;
}) {
  const whatsappHref = getWhatsappLink('Hi! I found Bloom by Bitisha and would love to know more.');
  const linkCls = light
    ? 'inline-flex h-9 w-9 items-center justify-center rounded-full border border-cream/30 text-cream/90 transition-colors hover:border-roseLight hover:bg-roseLight hover:text-plum'
    : 'inline-flex h-9 w-9 items-center justify-center rounded-full border border-plum/20 text-plum/70 transition-colors hover:border-roseDeep hover:text-roseDeep dark:border-rose/30 dark:text-nightMuted dark:hover:border-roseLight dark:hover:text-roseLight';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {links.map(({ name, href, Icon }) => (
        <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name} title={name} className={linkCls}>
          <Icon size={iconSize} />
        </a>
      ))}
      {whatsappHref && (
        <a href={whatsappHref} target="_blank" rel="noreferrer" aria-label="WhatsApp" title="WhatsApp" className={linkCls}>
          <WhatsAppIcon size={iconSize} />
        </a>
      )}
    </div>
  );
}