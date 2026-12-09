'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { CartDrawer } from './cart-drawer';

const NAV_LINKS = [
  { href: '/shop', label: 'Shop All' },
  { href: '/shop/senator-wear', label: 'Senator Wear' },
  { href: '/shop/kaftans', label: 'Kaftans' },
  { href: '/shop/jalabias', label: 'Jalabias' },
  { href: '/about', label: 'About' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { count, loading } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const headerClass = scrolled
    ? 'bg-bone/95 backdrop-blur-md border-b border-ink/10 shadow-[0_1px_12px_rgba(20,18,16,0.04)]'
    : 'bg-bone/85 backdrop-blur-sm';

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${headerClass}`}>
        <div className='mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:h-20 md:px-8'>
          <Link href='/' className='font-display text-lg tracking-[0.28em] text-ink md:text-xl' aria-label='HARFIRIKA home'>
            HARFIRIKA
          </Link>
          <nav className='hidden md:flex items-center gap-6'>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[0.8125rem] uppercase tracking-[0.14em] transition-colors duration-300 hover:text-terracotta ${pathname === link.href ? 'text-terracotta' : 'text-ink/70'}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className='flex items-center gap-3'>
            <button className='md:hidden rounded-full p-1.5 hover:bg-ink/5' onClick={() => setMobileOpen(true)} aria-label='Open menu'>
              <Menu className='h-5 w-5 text-ink' />
            </button>
            <button
              onClick={() => setCartOpen(true)}
              className='relative rounded-full p-1.5 transition-colors hover:bg-ink/5'
              aria-label={`Open cart${!loading && count > 0 ? `, ${count} items` : ''}`}
            >
              <ShoppingBag className='h-5 w-5 text-ink/80 transition-colors hover:text-terracotta' />
              {!loading && count > 0 && (
                <span className='absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[0.625rem] font-medium text-bone'>
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className='fixed inset-0 z-50 md:hidden'>
          <div className='absolute inset-0 bg-ink/40 backdrop-blur-sm' onClick={() => setMobileOpen(false)} />
          <div className='absolute left-0 top-0 h-full w-[78%] max-w-xs rounded-r-2xl bg-bone p-6 shadow-xl animate-fade-in'>
            <div className='flex items-center justify-between'>
              <span className='font-display text-lg tracking-[0.28em]'>HARFIRIKA</span>
              <button onClick={() => setMobileOpen(false)} aria-label='Close menu' className='rounded-full p-1 hover:bg-ink/5'>
                <X className='h-5 w-5' />
              </button>
            </div>
            <nav className='mt-10 flex flex-col gap-5'>
              {NAV_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className={`text-sm uppercase tracking-[0.16em] transition-colors ${pathname === link.href ? 'text-terracotta' : 'text-ink/80'}`}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}