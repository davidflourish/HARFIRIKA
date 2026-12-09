'use client';

import Link from 'next/link';
import { RefreshCcw } from 'lucide-react';

export default function StorefrontError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className='flex min-h-screen items-center justify-center bg-bone px-6 py-24 text-center'>
      <div className='max-w-md'>
        <p className='eyebrow text-terracotta'>A quiet pause</p>
        <h1 className='mt-4 font-display text-3xl text-ink md:text-4xl'>The collection is momentarily unavailable.</h1>
        <p className='mt-4 text-sm leading-relaxed text-ink/60'>Our catalogue is taking a moment to reconnect. Please try again, or return to the HARFIRIKA home.</p>
        <div className='mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row'>
          <button onClick={reset} className='inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-xs uppercase tracking-[0.16em] text-bone transition-colors hover:bg-ink-soft'>
            <RefreshCcw className='h-4 w-4' /> Try again
          </button>
          <Link href='/' className='rounded-full border border-ink/20 px-6 py-3 text-xs uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bone'>
            Return home
          </Link>
        </div>
      </div>
    </main>
  );
}