import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Frequently asked questions about ordering, shipping, returns, and care from HARFIRIKA.',
};

const FAQS = [
  {
    q: 'Do I need an account to order?',
    a: 'No. We offer guest checkout — you can place an order with just your contact and delivery details, without creating an account.',
  },
  {
    q: 'Which payment methods do you accept?',
    a: 'Nigerian customers can pay securely via Paystack (cards, bank transfer, USSD). International customers can pay via Stripe. All payments are verified server-side before an order is confirmed.',
  },
  {
    q: 'How long does delivery take?',
    a: 'Standard delivery within Nigeria takes 3–5 working days. Express delivery is next working day in Lagos for orders placed before 1pm. Studio pickup is available at no charge.',
  },
  {
    q: 'Can I return or exchange a garment?',
    a: 'Yes. Returns and exchanges are accepted within 14 days of delivery, provided the garment is unworn and in its original condition. See our Returns page for the full process.',
  },
  {
    q: 'How should I care for my HARFIRIKA garment?',
    a: 'Care instructions are listed on each product page. As a general rule, dry cleaning is recommended for tailored pieces, while kaftans and jalabias can be gently hand-washed or machine-washed cold.',
  },
  {
    q: 'Do you make garments to order?',
    a: 'Our current collection is produced in small ready-to-wear runs. Custom tailoring may be available on request — please contact our studio for details.',
  },
  {
    q: 'Why are some sizes out of stock?',
    a: 'We produce in small runs — never more than forty pieces of any design. When a variant sells out, it reflects genuine stock levels, not manufactured scarcity. New arrivals are announced through our newsletter.',
  },
];

export default function FAQPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 md:px-8 md:pt-32">
      <p className="eyebrow text-ink/50">Help &amp; Information</p>
      <h1 className="mt-3 font-display text-3xl md:text-4xl">Frequently Asked Questions</h1>

      <div className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
        {FAQS.map((faq) => (
          <details key={faq.q} className="group py-5">
            <summary className="flex cursor-pointer items-center justify-between font-display text-base text-ink/85">
              {faq.q}
              <span className="text-ink/40 transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">{faq.a}</p>
          </details>
        ))}
      </div>

      <p className="mt-10 text-sm text-ink/60">
        Still have a question?{' '}
        <a href="/contact" className="text-terracotta underline-offset-4 hover:underline">
          Contact our studio
        </a>
        .
      </p>
    </div>
  );
}
