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
          We are not a fast-fashion retailer.
        </h1>
        <p className="motto mx-auto mt-6 max-w-xl text-lg text-bone/70 md:text-xl">
          Wear the Legacy. Crafted for Distinction.
        </p>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-20 md:px-8 md:py-28">
        <h2 className="font-display text-2xl md:text-3xl">Where we begin</h2>
        <div className="mt-6 space-y-5 text-base leading-relaxed text-ink/75">
          <p>
            HARFIRIKA was founded on a simple conviction: that clothing can be a statement of
            identity, not just a covering for the body. We make contemporary traditional garments
            for men and women who understand that true elegance is quiet, considered, and rooted.
          </p>
          <p>
            Our home is Lagos. Our workshop sits in a small studio where the same families that have
            supplied our craft for a generation still work by hand. Every garment passes through
            nine hand-guided operations before it leaves the door, and we never produce more than
            forty pieces of any design at a time.
          </p>
          <p>
            We choose cloth that holds its shape through years of wear — long-staple cotton, mulberry
            silk, canvas-fronted collars. Seams are single-needle topstitched. Embroidery is worked
            by hand across roughly four hours per piece. Hand-rolled edges run nearly three metres
            per garment because a machine hem would stiffen the fall of the cloth.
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
          Every HARFIRIKA garment is a statement of distinction. We invite you to wear the legacy.
        </p>
      </section>
    </div>
  );
}
