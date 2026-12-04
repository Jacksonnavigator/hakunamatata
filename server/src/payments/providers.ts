// Deposit payments behind a provider interface. Bank transfer is always available; card payments
// (Stripe, test mode only) are off unless PAYMENTS_ENABLED=true and a test secret key is set.
import type { Env } from '../config/env.ts';

export interface DepositRequest {
  reference: string;
  tourTitle: string;
  depositUsd: number;
  customerEmail: string;
  returnUrl: string;
}

export type DepositMethod =
  | { kind: 'bank_transfer'; configured: boolean; details: { label: string; value: string }[] }
  | { kind: 'redirect'; url: string };

export interface PaymentProvider {
  readonly id: string;
  readonly enabled: boolean;
  /** Returns how the customer can pay the deposit. */
  depositMethod(req: DepositRequest): Promise<DepositMethod>;
}

const PLACEHOLDER = 'To be provided by Hakuna Matata Tanzania';

export function bankTransferProvider(env: Env): PaymentProvider {
  const fields: [string, string | undefined][] = [
    ['Account name', env.BANK_ACCOUNT_NAME],
    ['Bank', env.BANK_NAME],
    ['Account number', env.BANK_ACCOUNT_NUMBER],
    ['SWIFT/BIC', env.BANK_SWIFT],
    ['Branch', env.BANK_BRANCH],
  ];
  const configured = fields.every(([, v]) => Boolean(v?.trim()));
  return {
    id: 'bank_transfer',
    enabled: true,
    async depositMethod() {
      return {
        kind: 'bank_transfer',
        configured,
        details: fields.map(([label, value]) => ({ label, value: value?.trim() || PLACEHOLDER })),
      };
    },
  };
}

/**
 * Stripe Checkout in TEST MODE only, via the REST API (no SDK dependency). Refuses live keys.
 * Not exercised against Stripe in this phase; it stays disabled by default.
 */
export function stripeTestProvider(env: Env, fetchImpl: typeof fetch = fetch): PaymentProvider {
  const key = env.STRIPE_SECRET_KEY ?? '';
  const enabled = env.PAYMENTS_ENABLED && key.startsWith('sk_test_');
  return {
    id: 'stripe_test',
    enabled,
    async depositMethod(req) {
      if (!enabled) throw new Error('Stripe test provider is disabled');
      const body = new URLSearchParams({
        mode: 'payment',
        'line_items[0][quantity]': '1',
        'line_items[0][price_data][currency]': 'usd',
        'line_items[0][price_data][unit_amount]': String(Math.round(req.depositUsd * 100)),
        'line_items[0][price_data][product_data][name]': `Deposit: ${req.tourTitle} (${req.reference})`,
        customer_email: req.customerEmail,
        client_reference_id: req.reference,
        success_url: `${req.returnUrl}?paid=1`,
        cancel_url: req.returnUrl,
      });
      const res = await fetchImpl('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      if (!res.ok) throw new Error(`Stripe responded ${res.status}`);
      const session = (await res.json()) as { url?: string };
      if (!session.url) throw new Error('Stripe session has no URL');
      return { kind: 'redirect', url: session.url };
    },
  };
}

export interface Payments {
  /** Always available: shows bank details (or visible placeholders). */
  bank: PaymentProvider;
  /** Card checkout, or null when disabled (the default). */
  card: PaymentProvider | null;
}

export function createPayments(env: Env): Payments {
  const stripe = stripeTestProvider(env);
  return { bank: bankTransferProvider(env), card: stripe.enabled ? stripe : null };
}
