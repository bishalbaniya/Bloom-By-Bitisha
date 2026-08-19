import Reveal from '../common/Reveal';
import SocialLinks from '../common/SocialLinks';
import { FlowerLineArt, Sparkle, Petal } from '../common/Decorations';

export default function ContactSection() {
  return (
    <section className="relative overflow-hidden bg-roseDeep">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-rose/25 blur-3xl" />
      <div className="pointer-events-none absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-peach/15 blur-3xl" />
      <Sparkle className="absolute left-[10%] top-16 text-roseLight/70" size={22} />
      <Sparkle className="absolute right-[14%] top-1/3 text-peach/60" size={16} />
      <Petal className="absolute bottom-12 left-[18%] -rotate-12 text-sage/50" size={40} />
      <FlowerLineArt className="absolute right-8 top-8 text-roseLight/50" size={80} />

      <Reveal>
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-8 px-6 py-24 text-center sm:px-8 md:py-32">
          <h2 className="font-serif text-4xl font-medium leading-tight text-cream sm:text-5xl">
            May there always be a little beauty in the everyday.
          </h2>
          <p className="max-w-lg text-lg leading-relaxed text-cream/80">
            Thank you for wandering through Bloom by Bitisha. If something caught your eye — or you’d like
            something made just for you — say hello.
          </p>
          <SocialLinks className="gap-4" iconSize={22} light />
          <a
            href="#collection"
            className="mt-2 rounded-full bg-cream px-7 py-3 text-sm font-semibold text-roseDeep shadow-soft transition-colors hover:bg-blush"
          >
            Take another look
          </a>
        </div>
      </Reveal>
    </section>
  );
}