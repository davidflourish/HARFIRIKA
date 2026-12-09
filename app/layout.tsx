import './globals.css';
import type { Metadata } from 'next';
import { Inter, Fraunces } from 'next/font/google';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { CartProvider } from '@/lib/cart-context';
import { SITE } from '@/lib/commerce';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
  axes: ['opsz'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: 'HARFIRIKA \u2014 Wear the Legacy. Crafted for Distinction.',
    template: '%s \u2014 HARFIRIKA',
  },
  description:
    'Premium contemporary traditional fashion rooted in heritage craftsmanship. Senator wear, kaftans, and jalabias, hand-finished in Lagos.',
  openGraph: {
    type: 'website',
    siteName: 'HARFIRIKA',
    title: 'HARFIRIKA \u2014 Wear the Legacy. Crafted for Distinction.',
    description:
      'Premium contemporary traditional fashion rooted in heritage craftsmanship.',
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="font-sans antialiased">
        <CartProvider>
          <SiteHeader />
          <main className="min-h-screen">{children}</main>
          <SiteFooter />
        </CartProvider>
      </body>
    </html>
  );
}
