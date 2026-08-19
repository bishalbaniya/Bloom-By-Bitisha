import Reveal from '../common/Reveal';
import { FlowerLineArt } from '../common/Decorations';

const tones = {
  rose: {
    section: 'bg-gradient-to-b from-rose to-roseLight',
    text: 'text-plum',
    ornament: 'text-sage',
    source: 'text-plum/70',
  },
  soft: {
    section: 'bg-gradient-to-b from-blush to-cream dark:from-nightSurface dark:to-night',
    text: 'text-plum dark:text-nightText',
    ornament: 'text-sage',
    source: 'text-plum/70 dark:text-nightMuted',
  },
  deep: {
    section: 'bg-roseDeep',
    text: 'text-cream',
    ornament: 'text-roseLight',
    source: 'text-cream/70',
  },
};

export default function QuoteSection({
  text,
  source,
  tone = 'soft',
}: {
  text: string;
  source?: string;
  tone?: keyof typeof tones;
}) {
  const t = tones[tone];

  return (
    <section className={t.section}>
      <div className="relative mx-auto max-w-4xl px-6 py-20 text-center sm:px-8 md:py-28">
        <FlowerLineArt className={`mx-auto mb-8 ${t.ornament}`} size={44} />
        <Reveal>
          <figure>
            <blockquote className={`font-serif text-3xl font-light italic leading-snug ${t.text} sm:text-4xl md:text-[2.9rem]`}>
              {text}
            </blockquote>
            {source && (
              <figcaption className={`mt-6 text-xs font-semibold uppercase tracking-[0.3em] ${t.source}`}>
                — {source}
              </figcaption>
            )}
          </figure>
        </Reveal>
      </div>
    </section>
  );
}