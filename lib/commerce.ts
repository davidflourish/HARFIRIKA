export function formatNaira(kobo: number): string {
  const naira = kobo / 100;
  return `₦${naira.toLocaleString('en-NG', {
    minimumFractionDigits: naira % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export const SHIPPING = {
  freeThresholdKobo: 5_000_000,
  pickup: 0,
  standard: 250_000,
  express: 550_000,
} as const;

export const DELIVERY_OPTIONS = [
  {
    value: 'standard',
    label: 'Standard delivery',
    detail: 'Lagos 2–3 working days. Nationwide 3–5 working days.',
  },
  {
    value: 'express',
    label: 'Express delivery',
    detail: 'Next working day within Lagos where orders are placed before 1pm.',
  },
  {
    value: 'pickup',
    label: 'Studio pickup',
    detail: 'Collect from our Lagos studio. No delivery fee.',
  },
] as const;

export type DeliveryOption = (typeof DELIVERY_OPTIONS)[number]['value'];

export function shippingFor(option: DeliveryOption, subtotalKobo: number): number {
  if (subtotalKobo >= SHIPPING.freeThresholdKobo) return 0;
  return SHIPPING[option];
}

export const SITE = {
  name: 'HARFIRIKA',
  motto: 'Wear the Legacy. Crafted for Distinction.',
  url: 'https://harfirika.com',
  email: 'harfirikaclothingofficial@gmail.com',
  phone: '+234 7033917378',
  address: '14b Akin Adesola Street, Victoria Island, Lagos, Nigeria',
} as const;
