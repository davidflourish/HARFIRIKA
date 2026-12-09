import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Size Guide',
  description: 'Measurement guides for senator wear, kaftans, jalabias, and more from HARFIRIKA.',
};

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

const TOP_MEASUREMENTS: Record<string, { chest: string; waist: string; length: string }> = {
  S: { chest: '96–101 cm', waist: '80–85 cm', length: '72 cm' },
  M: { chest: '102–107 cm', waist: '86–91 cm', length: '74 cm' },
  L: { chest: '108–113 cm', waist: '92–97 cm', length: '76 cm' },
  XL: { chest: '114–119 cm', waist: '98–103 cm', length: '78 cm' },
  XXL: { chest: '120–125 cm', waist: '104–109 cm', length: '80 cm' },
};

const KAFTAN_MEASUREMENTS: Record<string, { chest: string; length: string; sleeve: string }> = {
  S: { chest: '110 cm', length: '140 cm', sleeve: '60 cm' },
  M: { chest: '116 cm', length: '142 cm', sleeve: '62 cm' },
  L: { chest: '122 cm', length: '144 cm', sleeve: '64 cm' },
  XL: { chest: '128 cm', length: '146 cm', sleeve: '66 cm' },
  XXL: { chest: '134 cm', length: '148 cm', sleeve: '68 cm' },
};

export default function SizeGuidePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-28 md:px-8 md:pt-32">
      <p className="eyebrow text-ink/50">Fit &amp; Measurements</p>
      <h1 className="mt-3 font-display text-3xl md:text-4xl">Size Guide</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/65">
        Our garments are cut to a contemporary tailored fit. If you prefer a looser silhouette,
        consider sizing up. For any uncertainty, contact us before ordering.
      </p>

      {/* How to measure */}
      <section className="mt-12 border border-ink/10 p-6 md:p-8">
        <h2 className="font-display text-xl">How to Measure</h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink/70">
          <li><strong className="text-ink">Chest:</strong> Measure around the fullest part of your chest, keeping the tape level under the arms.</li>
          <li><strong className="text-ink">Waist:</strong> Measure around your natural waistline, keeping the tape comfortably loose.</li>
          <li><strong className="text-ink">Length:</strong> For tops, measure from the highest point of the shoulder to the desired hem.</li>
          <li><strong className="text-ink">Sleeve:</strong> Measure from the shoulder seam to the wrist with the arm slightly bent.</li>
        </ul>
        <p className="mt-4 text-xs text-ink/55">
          Use a soft measuring tape. Wear lightweight clothing while measuring. If your
          measurements fall between sizes, choose the larger size for comfort.
        </p>
      </section>

      {/* Senator wear / tops table */}
      <section className="mt-10">
        <h2 className="font-display text-xl">Senator Wear &amp; Tailored Tops</h2>
        <div className="mt-4 overflow-x-auto border border-ink/10">
          <table className="w-full text-sm">
            <thead className="bg-stone-light/50">
              <tr className="text-left">
                <th className="px-4 py-3 font-medium text-ink/70">Size</th>
                <th className="px-4 py-3 font-medium text-ink/70">Chest</th>
                <th className="px-4 py-3 font-medium text-ink/70">Waist</th>
                <th className="px-4 py-3 font-medium text-ink/70">Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {SIZES.map((size) => (
                <tr key={size}>
                  <td className="px-4 py-3 font-display">{size}</td>
                  <td className="px-4 py-3 text-ink/70">{TOP_MEASUREMENTS[size].chest}</td>
                  <td className="px-4 py-3 text-ink/70">{TOP_MEASUREMENTS[size].waist}</td>
                  <td className="px-4 py-3 text-ink/70">{TOP_MEASUREMENTS[size].length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Kaftan table */}
      <section className="mt-10">
        <h2 className="font-display text-xl">Kaftans</h2>
        <p className="mt-2 text-xs text-ink/55">Kaftans are cut to a relaxed, flowing fit.</p>
        <div className="mt-4 overflow-x-auto border border-ink/10">
          <table className="w-full text-sm">
            <thead className="bg-stone-light/50">
              <tr className="text-left">
                <th className="px-4 py-3 font-medium text-ink/70">Size</th>
                <th className="px-4 py-3 font-medium text-ink/70">Chest</th>
                <th className="px-4 py-3 font-medium text-ink/70">Length</th>
                <th className="px-4 py-3 font-medium text-ink/70">Sleeve</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {SIZES.map((size) => (
                <tr key={size}>
                  <td className="px-4 py-3 font-display">{size}</td>
                  <td className="px-4 py-3 text-ink/70">{KAFTAN_MEASUREMENTS[size].chest}</td>
                  <td className="px-4 py-3 text-ink/70">{KAFTAN_MEASUREMENTS[size].length}</td>
                  <td className="px-4 py-3 text-ink/70">{KAFTAN_MEASUREMENTS[size].sleeve}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Jalabia */}
      <section className="mt-10">
        <h2 className="font-display text-xl">Jalabias</h2>
        <p className="mt-2 text-sm text-ink/70">
          Jalabias are cut to a single flowing &ldquo;One Size&rdquo; that comfortably fits chest
          measurements up to 130 cm. The deep side vents allow for ease of movement regardless of
          height.
        </p>
      </section>

      <p className="motto mt-16 text-center text-ink/60">
        Wear the Legacy. Crafted for Distinction.
      </p>
    </div>
  );
}
