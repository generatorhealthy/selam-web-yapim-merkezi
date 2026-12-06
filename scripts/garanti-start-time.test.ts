import { describe, test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';

// Execute the actual start handlers with synthetic DB/auth and no bank transport.
const source = readFileSync(new URL('../supabase/functions/garanti-payment/index.ts', import.meta.url), 'utf8');
const handlers = source.slice(source.indexOf('async function publicStart('), source.indexOf('/** Pending order'));
const js = new Bun.Transpiler({ loader: 'ts' }).transformSync(handlers);
const factory = new Function('db', 'CFG', 'json', 'sha256', 'oosForm', 'ipOf', 'OOS_USER', `${js}; return {publicStart,start};`);
const id = '11111111-1111-4111-8111-111111111111';
const secret = 'a'.repeat(48);

function setup({ status = 'pending', email = 'owner@example.test', subscription = null, enabled = true, storedHash = secret } = {} as any) {
  const formCalls: any[] = [];
  const inserts: any[] = [];
  const records: Record<string, any> = {
    garanti_settings: { enabled },
    orders: { id, status, amount: 3600, customer_email: 'owner@example.test', created_at: '2020-01-01T00:00:00Z' },
    garanti_checkout_tokens: { token_hash: storedHash, created_at: '2020-01-01T00:00:00Z' },
    garanti_subscriptions: subscription,
  };
  const db = {
    auth: { getUser: async () => ({ data: { user: { email } } }) },
    from(table: string) {
      const chain = {
        select: () => chain, eq: () => chain,
        maybeSingle: async () => ({ data: records[table] }),
        insert: async (value: any) => { inserts.push(value); return { error: null }; },
      };
      return chain;
    },
  };
  const api = factory(db, { totalPayments: 12 }, (body: unknown, status = 200) => ({ body, status }), async (s: string) => s,
    async (value: any) => { formCalls.push(value); return { action: 'synthetic-bank', fields: {} }; }, () => '127.0.0.1', 'PROVAUT');
  return { ...api, formCalls, inserts, req: new Request('https://app.example.test', { headers: { Authorization: 'Bearer synthetic' } }) };
}

describe('Garanti payment start without an order-age deadline', () => {
  test('card switching accepts an own pending order older than two hours', async () => {
    const s = setup();
    expect((await s.start(id, s.req, null, 7)).status).toBe(200);
    expect(s.formCalls[0].totalPayments).toBe(7);
    expect(s.formCalls[0].amountTl).toBe(3600);
  });
  test('public checkout accepts the matching bound secret regardless of its age', async () => {
    const s = setup();
    expect((await s.publicStart(id, secret, s.req)).status).toBe(200);
    expect(s.formCalls).toHaveLength(1);
  });
  test('removing the deadline does not allow a wrong or missing checkout secret', async () => {
    const s = setup();
    expect((await s.publicStart(id, 'b'.repeat(48), s.req)).status).toBe(403);
    expect((await s.publicStart(id, undefined, s.req)).status).toBe(403);
    expect(s.formCalls).toHaveLength(0);
  });
  test('another account cannot start the order', async () => {
    const s = setup({ email: 'other@example.test' });
    expect((await s.start(id, s.req, null)).status).toBe(403);
    expect(s.inserts).toHaveLength(0);
  });
  test('paid orders cannot be started again', async () => {
    const s = setup({ status: 'paid' });
    expect((await s.start(id, s.req, null)).status).toBe(409);
    expect(s.formCalls).toHaveLength(0);
  });
  test('an already processed bank subscription cannot be started again', async () => {
    const s = setup({ subscription: { status: 'paid' } });
    expect((await s.start(id, s.req, null)).status).toBe(409);
    expect(s.formCalls).toHaveLength(0);
  });
});