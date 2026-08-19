import Reveal from '../common/Reveal';
import { FlowerLineArt, Petal } from '../common/Decorations';
import type { SiteImages } from '../../hooks/useSiteImages';

export default function BrandStory({ images }: { images: SiteImages }) {
  return (
    <section className="relative overflow-hidden bg-cream dark:bg-night">
      <FlowerLineArt className="absolute right-10 top-10 hidden text-sage/70 lg:block" size={90} />
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 sm:px-8 md:grid-cols-[1fr_1.05fr] md:gap-16 md:py-28">
        <Reveal className="relative order-2 md:order-1">
          <div className="group relative mx-auto max-w-md">
            <div className="absolute -inset-5 -z-10 rotate-3 rounded-[2.5rem] bg-blush dark:bg-nightSurface" />
            <Petal className="absolute -left-6 -top-6 -rotate-12 text-sage/70" size={30} />
            {images.brandStory ? (
              <div className="overflow-hidden rounded-[2rem] shadow-soft ring-1 ring-white/60 dark:ring-rose/20">
                <img
                  src={images.brandStory}
                  alt="A handmade bloom from the studio"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover will-change-transform transition-transform duration-700 ease-out group-hover:scale-[1.08]"
                />
              </div>
            ) : (
              <div className="flex h-64 w-full items-center justify-center rounded-[2rem] bg-blush/60 text-plum/70 dark:bg-nightSurface dark:text-nightMuted">
                <p className="font-serif text-lg italic">Add a story image from the dashboard.</p>
              </div>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.15} className="order-1 md:order-2">
          <p className="eyebrow">The maker’s story</p>
          <h2 className="mt-4 font-serif text-4xl font-medium leading-[1.05] text-plum dark:text-nightText sm:text-5xl">
            Made by hand.
            <br />
            Made to make someone smile.
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-muted dark:text-nightMuted">
            Every flower, little charm, and tiny detail is made with patience and love — not to be perfect,
            but to feel personal.
          </p>
          <p className="mt-4 max-w-md text-base leading-relaxed text-plum/80 dark:text-nightMuted">
            This is a small corner of the world where flowers are made to stay, and tiny things are made to be kept.
          </p>
        </Reveal>
      </div>
    </section>
  );
}