import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, Flower2 } from 'lucide-react';
import { Sparkle, Petal, Blob } from '../common/Decorations';
import type { SiteImages } from '../../hooks/useSiteImages';

export default function Hero({ images }: { images: SiteImages }) {
  const reduce = useReducedMotion();

  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: 'easeOut' as const },
        };

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-b from-blush via-cream to-cream dark:from-nightSurface dark:via-night dark:to-night"
    >
      <Sparkle className="absolute left-[8%] top-32 hidden text-roseLight lg:block" size={22} />
      <Sparkle className="absolute left-[16%] top-[46%] hidden text-peach/70 md:block" size={16} />
      <Petal className="absolute right-[42%] top-24 hidden rotate-12 text-sage/60 lg:block" size={28} />
      <Petal className="absolute bottom-24 left-[6%] hidden -rotate-6 text-peach/50 lg:block" size={34} />

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-32 sm:px-8 md:grid-cols-[1.05fr_1fr] md:pb-28 md:pt-40">
        <div className="relative z-10 text-center md:text-left">
          <motion.p {...fade(0)} className="eyebrow">
            Bloom by Bitisha · Handmade with love
          </motion.p>
          <motion.h1
            {...fade(0.1)}
            className="mt-6 font-serif text-[clamp(3.4rem,8vw,6.8rem)] font-medium leading-[0.98] tracking-tight text-plum dark:text-nightText"
          >
            Little things,
            <br />
            made with <span className="italic text-rose">love.</span>
          </motion.h1>
          <motion.p
            {...fade(0.25)}
            className="mx-auto mt-7 max-w-md text-base leading-relaxed text-muted md:mx-0 dark:text-nightMuted"
          >
            Handmade flowers and little treasures created with heart — blooms that stay, and tiny things
            made to be kept.
          </motion.p>
          <motion.div {...fade(0.4)} className="mt-10">
            <a href="#collection" className="btn-primary">
              Explore the collection
              <ArrowDown size={16} />
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className="relative mx-auto w-full max-w-md md:max-w-none"
        >
          <div className="relative mx-auto aspect-square w-full max-w-[24rem] md:ml-auto md:mr-6">
            <div className="absolute -inset-6 -z-10 -rotate-6 text-rose/35 dark:text-rose/40">
              <Blob />
            </div>
            <div className="absolute -right-12 -top-12 -z-10 h-44 w-44 text-blush dark:text-nightSurface">
              <Blob />
            </div>

            {images.heroMain ? (
              <div className="group/main h-full w-full rotate-2 overflow-hidden rounded-[2.5rem] shadow-lift ring-1 ring-white/60 dark:ring-rose/20">
                <img
                  src={images.heroMain}
                  alt="Handmade bloom"
                  loading="eager"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/main:scale-[1.08]"
                />
              </div>
            ) : (
              <div className="flex h-full w-full rotate-2 flex-col items-center justify-center gap-3 rounded-[2.5rem] bg-gradient-to-b from-roseLight to-blush text-plum/70 dark:from-nightCard dark:to-nightSurface dark:text-nightMuted">
                <Flower2 size={44} aria-hidden />
                <p className="font-serif text-lg italic">The hero image will appear here.</p>
              </div>
            )}

            {images.heroSecondary1 && (
              <div className="group/sec1 absolute -top-7 -right-5 h-20 w-20 rotate-6 overflow-hidden rounded-[1.25rem] shadow-soft ring-1 ring-white/70 dark:ring-rose/20 sm:h-24 sm:w-24 lg:-right-9 lg:h-28 lg:w-28">
                <img
                  src={images.heroSecondary1}
                  alt="Handmade charm"
                  loading="eager"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/sec1:scale-[1.12]"
                />
              </div>
            )}

            {images.heroSecondary2 && (
              <div className="group/sec2 absolute -left-6 -bottom-6 h-24 w-24 -rotate-6 overflow-hidden rounded-[1.25rem] shadow-soft ring-1 ring-white/70 dark:ring-rose/20 sm:h-28 sm:w-28 lg:-left-10">
                <img
                  src={images.heroSecondary2}
                  alt="Handmade clip"
                  loading="eager"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/sec2:scale-[1.12]"
                />
              </div>
            )}

            <Petal className="absolute -top-6 -left-5 -rotate-12 text-sage/70" size={26} />

            <div className="absolute -bottom-6 right-4 rounded-2xl bg-white/90 px-5 py-2.5 shadow-soft dark:bg-nightCard sm:right-8">
              <p className="font-serif text-lg italic text-plum dark:text-nightText">Little things, made with love.</p>
            </div>
          </div>
        </motion.div>
      </div>

      <p className="mx-auto max-w-3xl px-6 pb-20 text-center font-serif text-2xl font-light italic leading-relaxed text-plum/80 dark:text-nightMuted sm:text-3xl">
        “Some things are more beautiful because they are made by hand.”
      </p>
    </section>
  );
}