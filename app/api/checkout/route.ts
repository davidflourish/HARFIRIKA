import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import type { PlacedOrder } from '@/lib/types';

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const {
    cartToken, customerName, customerEmail, customerPhone,
    addressLine1, addressLine2, city, state, country, postalCode,
    deliveryOption, discountCode,
  } = body as Record<string, string>;

  if (!cartToken || !customerName || !customerEmail || !customerPhone || !addressLine1 || !city || !state || !deliveryOption) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const idempotencyKey = `${cartToken}-${Date.now()}`;

  const { data, error } = await supabase.rpc('place_order', {
    p_cart_token: cartToken,
    p_customer_name: customerName,
    p_customer_email: customerEmail,
    p_customer_phone: customerPhone,
    p_address_line1: addressLine1,
    p_address_line2: addressLine2 || null,
    p_city: city,
    p_state: state,
    p_country: country || 'Nigeria',
    p_postal_code: postalCode || null,
    p_delivery_option: deliveryOption,
    p_discount_code: discountCode || null,
    p_idempotency_key: idempotencyKey,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const order = data as PlacedOrder;
  return NextResponse.json({ order });
}
