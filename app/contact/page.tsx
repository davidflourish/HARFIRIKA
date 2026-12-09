import { Metadata } from 'next';
import { Mail, Phone, MapPin } from 'lucide-react';
import { SITE } from '@/lib/commerce';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Reach the HARFIRIKA studio in Lagos for orders, custom requests, or care advice.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 md:px-8 md:pt-32">
      <p className="eyebrow text-ink/50">Get in Touch</p>
      <h1 className="mt-3 font-display text-3xl md:text-4xl">Contact Us</h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink/65">
        Questions about a garment, an order, or a custom request? We respond to all enquiries
        within two working days.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="border border-ink/10 p-5">
          <Mail className="h-5 w-5 text-terracotta" />
          <p className="mt-3 eyebrow text-ink/50">Email</p>
          <p className="mt-1 text-sm text-ink/75">{SITE.email}</p>
        </div>
        <div className="border border-ink/10 p-5">
          <Phone className="h-5 w-5 text-terracotta" />
          <p className="mt-3 eyebrow text-ink/50">Phone</p>
          <p className="mt-1 text-sm text-ink/75">{SITE.phone}</p>
        </div>
        <div className="border border-ink/10 p-5">
          <MapPin className="h-5 w-5 text-terracotta" />
          <p className="mt-3 eyebrow text-ink/50">Studio</p>
          <p className="mt-1 text-sm leading-relaxed text-ink/75">{SITE.address}</p>
        </div>
      </div>

      <p className="motto mt-16 text-center text-ink/60">
        Wear the Legacy. Crafted for Distinction.
      </p>
    </div>
  );
}
