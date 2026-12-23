import { Metadata } from 'next';
import { SITE } from '@/lib/commerce';

export const metadata: Metadata = {
  title: 'Our Story',
  description:
    'HARFIRIKA — premium contemporary traditional fashion rooted in heritage craftsmanship. Hand-finished in Lagos, made in small runs.',
};

export default function AboutPage() {
  return (
    <div className="pt-16 md:pt-20">
      <section className="bg-ink px-4 py-24 text-center text-bone md:px-8 md:py-36">
        <p className="eyebrow text-bone/50">The House of HARFIRIKA</p>
        <h1 className="mx-auto mt-6 max-w-3xl font-display text-4xl leading-[1.15] md:text-6xl">
          A house built on restraint and hand-craft.
        </h1>
        <p className="motto mx-auto mt-6 max-w-xl text-lg text-bone/70 md:text-xl">
         Wear the Legacy. Crafted for Distinction.
        </p>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-20 md:px-8 md:py-28">
        <h2 className="font-display text-2xl md:text-3xl">Where we begin</h2>
        <div className="mt-6 space-y-5 text-base leading-relaxed text-ink/75">
          <p>
            We are a house built on a refusal. In an industry that chases trends, speeds up production, and treats clothing as disposable,
            HARFIRIKA chose a different path. We do not measure success in volume or seasons. We measure it in permanence.
            Clothing is not a covering for the body it is a statement of identity, meant to be worn with quiet confidence and kept for years.
          </p>
          <p>
            Our home is Lagos, and our heritage lives in a small studio where the same families who have supplied our craft for a generation still work by hand.
            Every garment that leaves our workshop carries their history—passed through nine hand-guided operations before it ever reaches the door. We never produce more than forty pieces of any design at a time. 
            Scarcity is not a marketing tactic for us; it is the natural result of honoring the hands that make the work and the time true craftsmanship requires.
          </p>
          <p>
            True distinction is quiet, considered, and rooted. It is found in cloth chosen to hold its shape through years of wear: long-staple cotton, mulberry silk, canvas-fronted collars.
            It is in seams that are single-needle topstitched, and embroidery worked entirely by hand across roughly four hours per piece.
            It is in hand-rolled edges running nearly three metres per garment—because we know a machine hem would stiffen the fall of the cloth.

            Every detail is a deliberate decision to preserve the drape, the movement, and the integrity of the garment.
          </p>
        </div>
      </section>

      <section className="bg-stone-light/40 px-4 py-20 md:px-8 md:py-28">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center font-display text-2xl md:text-3xl">What we believe</h2>
          <div className="mt-12 grid gap-12 md:grid-cols-3">
            <div>
              <p className="font-display text-5xl text-terracotta">01</p>
              <h3 className="mt-4 font-display text-xl">Considered Materials</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">
                Long-staple cotton, mulberry silk, canvas-fronted collars. Cloth that holds its
                shape and its drape through years of wear.
              </p>
            </div>
            <div>
              <p className="font-display text-5xl text-terracotta">02</p>
              <h3 className="mt-4 font-display text-xl">Hand-Finished</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">
                Hand-worked embroidery, hand-rolled edges, single-needle topstitching. The marks of
                the maker are intentional, not hidden.
              </p>
            </div>
            <div>
              <p className="font-display text-5xl text-terracotta">03</p>
              <h3 className="mt-4 font-display text-xl">Small Runs</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/65">
                Never more than forty pieces at a time. Distinction is not made at scale, and
                scarcity here is real, not manufactured.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-20 text-center md:px-8 md:py-28">
        <p className="motto text-lg text-ink/70 md:text-xl">
          A quiet statement of identity, made by hand to endure.
        </p>
      </section>
    </div>
  );
}
