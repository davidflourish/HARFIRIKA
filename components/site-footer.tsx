'use client';

import Link from 'next/link';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { SITE } from '@/lib/commerce';

export function SiteFooter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'ok' | 'err' | 'dup'>('idle');

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    const { error } = await supabase
      .from('newsletter_subscribers')
      .insert({ email: email.trim().toLowerCase() });
    if (!error) {
      setStatus('ok');
      setEmail('');
    } else if (error.code === '23505') {
      setStatus('dup');
    } else {
      setStatus('err');
    }
  };

  return (
    <footer className="bg-ink text-bone">
      {/* Newsletter */}
      <div className="border-b border-bone/10 px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow text-bone/60">The HARFIRIKA Letter</p>
          <h2 className="mt-4 font-display text-2xl leading-snug md:text-3xl">
            Receive new arrivals, private collections, and the occasional note from our workshop.
          </h2>
          <p className="motto mt-4 text-bone/70">
            Wear the Legacy. Crafted for Distinction.
          </p>
          <form onSubmit={subscribe} className="mx-auto mt-8 flex max-w-md gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setStatus('idle');
              }}
              placeholder="Your email address"
              aria-label="Email address"
              className="flex-1 border-b border-bone/30 bg-transparent py-2 text-sm text-bone placeholder:text-bone/40 focus:border-bone focus:outline-none"
            />
            <button
              type="submit"
              className="border border-bone px-6 py-2 text-xs uppercase tracking-[0.18em] transition-colors hover:bg-bone hover:text-ink"
            >
              Subscribe
            </button>
          </form>
          {status === 'ok' && (
            <p className="mt-3 text-sm text-bone/70">Thank you. A confirmation is on its way.</p>
          )}
          {status === 'dup' && (
            <p className="mt-3 text-sm text-bone/60">You are already subscribed.</p>
          )}
          {status === 'err' && (
            <p className="mt-3 text-sm text-terracotta-light">Something went wrong. Please try again.</p>
          )}
        </div>
      </div>

      {/* Link columns */}
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-14 md:grid-cols-4 md:px-8">
        <div className="col-span-2 md:col-span-1">
          <p className="font-display text-xl tracking-[0.28em]">HARFIRIKA</p>
          <p className="mt-3 text-sm leading-relaxed text-bone/60">
            {SITE.address}
          </p>
          <p className="mt-2 text-sm text-bone/60">{SITE.email}</p>
          <p className="text-sm text-bone/60">{SITE.phone}</p>
        </div>
        <div>
          <p className="eyebrow text-bone/50">Shop</p>
          <ul className="mt-4 space-y-2.5 text-sm text-bone/70">
            <li><Link href="/shop" className="hover:text-bone">All Products</Link></li>
            <li><Link href="/shop/senator-wear" className="hover:text-bone">Senator Wear</Link></li>
            <li><Link href="/shop/kaftans" className="hover:text-bone">Kaftans</Link></li>
            <li><Link href="/shop/jalabias" className="hover:text-bone">Jalabias</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow text-bone/50">House</p>
          <ul className="mt-4 space-y-2.5 text-sm text-bone/70">
            <li><Link href="/about" className="hover:text-bone">Our Story</Link></li>
            <li><Link href="/size-guide" className="hover:text-bone">Size Guide</Link></li>
            <li><Link href="/contact" className="hover:text-bone">Contact</Link></li>
            <li><Link href="/faq" className="hover:text-bone">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow text-bone/50">Care</p>
          <ul className="mt-4 space-y-2.5 text-sm text-bone/70">
            <li><Link href="/shipping" className="hover:text-bone">Shipping</Link></li>
            <li><Link href="/returns" className="hover:text-bone">Returns &amp; Exchanges</Link></li>
            <li><Link href="/privacy" className="hover:text-bone">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-bone">Terms of Service</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-bone/10 px-4 py-6 md:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-xs text-bone/40 md:flex-row">
          <p>&copy; {new Date().getFullYear()} HARFIRIKA. All rights reserved.</p>
          <p className="motto text-bone/50">Wear the Legacy. Crafted for Distinction.</p>
        </div>
      </div>
    </footer>
  );
}
