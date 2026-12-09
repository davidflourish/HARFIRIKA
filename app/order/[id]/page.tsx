import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { formatNaira } from '@/lib/commerce';
import { CheckCircle2, Package, Truck, Mail } from 'lucide-react';

interface Props {
  params: { id: string };
}

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Order Confirmed',
  robots: { index: false, follow: false },
};

export default async function OrderConfirmationPage({ params }: Props) {
  const { data: order } = await supabase
    .from('orders')
    .select(
      'id, order_number, status, payment_status, customer_name, customer_email, total_kobo, subtotal_kobo, shipping_kobo, discount_kobo, delivery_option, address_line1, city, state, country'
    )
    .eq('id', params.id)
    .maybeSingle();

  if (!order) notFound();

  const { data: items } = await supabase
    .from('order_items')
    .select('product_title, colour_name, size, unit_price_kobo, quantity, image_url')
    .eq('order_id', order.id);

  const isPaid = order.payment_status === 'paid';

  return (
    <div className="mx-auto max-w-3xl px-4 pt-28 md:px-8 md:pt-36">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-terracotta/10">
          <CheckCircle2 className="h-8 w-8 text-terracotta" />
        </div>
        <h1 className="mt-6 font-display text-3xl md:text-4xl">
          {isPaid ? 'Order Confirmed' : 'Order Received'}
        </h1>
        <p className="mt-3 text-sm text-ink/65">
          Thank you, {order.customer_name.split(' ')[0]}. Your order{' '}
          <span className="font-medium text-ink">{order.order_number}</span> has been{' '}
          {isPaid ? 'placed and payment confirmed.' : 'placed. Payment is pending.'}
        </p>
        <p className="motto mt-4 text-ink/60">
          Wear the Legacy. Crafted for Distinction.
        </p>
      </div>

      {/* Next steps */}
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StepCard
          icon={<Mail className="h-5 w-5" />}
          title="Confirmation"
          text={`A receipt has been sent to ${order.customer_email}.`}
        />
        <StepCard
          icon={<Package className="h-5 w-5" />}
          title="Processing"
          text="We will prepare your garments in our Lagos workshop."
        />
        <StepCard
          icon={<Truck className="h-5 w-5" />}
          title="On the way"
          text="You will receive tracking details once your order ships."
        />
      </div>

      {/* Order details */}
      <div className="mt-10 border border-ink/10">
        <div className="border-b border-ink/10 px-5 py-4">
          <h2 className="font-display text-lg">Order Details</h2>
          <p className="mt-1 text-xs text-ink/55">Order {order.order_number}</p>
        </div>

        {/* Items */}
        <ul className="divide-y divide-ink/10">
          {(items ?? []).map((item, i) => (
            <li key={i} className="flex gap-4 px-5 py-4">
              <div className="h-16 w-14 flex-shrink-0 overflow-hidden bg-stone-light">
                {item.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image_url} alt={item.product_title} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="flex flex-1 items-center justify-between">
                <div>
                  <p className="text-sm font-display">{item.product_title}</p>
                  <p className="text-xs text-ink/55">
                    {item.colour_name} \u00B7 {item.size} \u00D7 {item.quantity}
                  </p>
                </div>
                <span className="text-sm">{formatNaira(item.unit_price_kobo * item.quantity)}</span>
              </div>
            </li>
          ))}
        </ul>

        {/* Totals + delivery */}
        <div className="grid grid-cols-1 gap-6 border-t border-ink/10 px-5 py-5 sm:grid-cols-2">
          <div>
            <p className="eyebrow text-ink/50">Delivery Address</p>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">
              {order.customer_name}<br />
              {order.address_line1}<br />
              {order.city}, {order.state}<br />
              {order.country}
            </p>
          </div>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink/60">Subtotal</dt>
              <dd>{formatNaira(order.subtotal_kobo)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink/60">Shipping</dt>
              <dd>{order.shipping_kobo === 0 ? 'Free' : formatNaira(order.shipping_kobo)}</dd>
            </div>
            {order.discount_kobo > 0 && (
              <div className="flex justify-between text-terracotta">
                <dt>Discount</dt>
                <dd>\u2212{formatNaira(order.discount_kobo)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-ink/10 pt-2 font-display text-base">
              <dt>Total</dt>
              <dd>{formatNaira(order.total_kobo)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-8 text-center">
        <a
          href="/shop"
          className="inline-block border border-ink px-8 py-3.5 text-xs uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-bone"
        >
          Continue Shopping
        </a>
      </div>
    </div>
  );
}

function StepCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="border border-ink/10 p-5">
      <div className="text-terracotta">{icon}</div>
      <p className="mt-3 text-sm font-display">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-ink/55">{text}</p>
    </div>
  );
}
