'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Package, PlusCircle, ArrowLeft } from 'lucide-react';
import { AdminProvider } from '@/lib/admin-context';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'All Products', icon: Package },
  { href: '/admin/products/new', label: 'Add New Product', icon: PlusCircle },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <AdminProvider>
      <div className='flex min-h-screen pt-16 md:pt-20'>
        <aside className='hidden w-60 flex-shrink-0 border-r border-ink/10 md:block'>
          <div className='sticky top-20 px-4 py-8'>
            <p className='eyebrow px-3 text-ink/45'>Studio Admin</p>
            <nav className='mt-6 flex flex-col gap-1'>
              {NAV.map((item) => {
                const active = item.href === '/admin' ? pathname === '/admin' : pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${active ? 'bg-ink text-bone' : 'text-ink/65 hover:bg-ink/5 hover:text-ink'}`}
                  >
                    <Icon className='h-4 w-4' />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className='mt-10 border-t border-ink/10 pt-6'>
              <Link href='/' className='flex items-center gap-2 px-3 text-xs uppercase tracking-[0.14em] text-ink/50 hover:text-terracotta'>
                <ArrowLeft className='h-3.5 w-3.5' /> View Store
              </Link>
            </div>
          </div>
        </aside>

        <div className='fixed inset-x-0 top-16 z-30 flex gap-2 overflow-x-auto border-b border-ink/10 bg-bone px-4 py-2 md:hidden'>
          {NAV.map((item) => {
            const active = item.href === '/admin' ? pathname === '/admin' : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs uppercase tracking-[0.12em] ${active ? 'bg-ink text-bone' : 'border border-ink/15 text-ink/60'}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <main className='flex-1 px-4 py-8 pt-20 md:px-10 md:py-10 md:pt-10'>{children}</main>
      </div>
    </AdminProvider>
  );
}