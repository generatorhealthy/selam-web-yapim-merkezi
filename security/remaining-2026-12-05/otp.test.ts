import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';

type Handler = (req: Request) => Promise<Response>;
const owner = '11111111-1111-4111-8111-111111111111';
const otp = { id: 'challenge', user_id: owner, code: '123456', failed_attempts: 0 };
function setup(options: { missingIdentity?: boolean; inactive?: boolean; claimError?: boolean; used?: boolean; authError?: boolean; wrongCode?: boolean } = {}) {
  let claimed = options.used ?? false;
  let links = 0;
  const identities: string[] = [];
  const filters: Array<[string, unknown]> = [];
  const client = {
    rpc: async (name: string, args: Record<string, unknown>) => {
      expect(name).toBe('consume_specialist_otp');
      expect(args.p_phone).toBe('905320000001');
      if (options.claimError) return { data: null, error: {} };
      if (claimed || options.missingIdentity || options.inactive || options.wrongCode) return { data: null, error: null };
      claimed = true;
      return { data: owner, error: null };
    },
    auth: { admin: {
      getUserById: async (id: string) => { identities.push(id); return { data: { user: { id, email: 'owner@example.invalid' } }, error: options.authError ? {} : null }; },
      generateLink: async ({ email }: { email: string }) => { links++; expect(email).toBe('owner@example.invalid'); return { data: { properties: { action_link: 'https://example.invalid/synthetic', hashed_token: 'synthetic' } }, error: null }; },
    } },
    from: (table: string) => {
      let update = false;
      const chain: Record<string, unknown> = {};
      for (const method of ['select', 'gte', 'order', 'limit']) chain[method] = () => chain;
      chain.eq = (key: string, value: unknown) => { filters.push([key, value]); return chain; };
      chain.update = () => { update = true; return chain; };
      chain.or = () => { throw new Error('Raw query injection is forbidden'); };
      chain.then = (ok: (result: unknown) => unknown) => {
        if (table === 'specialists') return Promise.resolve({ data: options.inactive ? [] : [{ user_id: owner }], error: null }).then(ok);
        if (!update) return Promise.resolve({ data: [{ ...otp, user_id: options.missingIdentity ? null : owner }], error: null }).then(ok);
        const result = options.claimError ? { data: null, error: {} } : { data: claimed ? [] : [{ id: otp.id }], error: null };
        claimed = true;
        return Promise.resolve(result).then(ok);
      };
      return chain;
    },
  };
  let handler: Handler | undefined;
  const source = new Bun.Transpiler({ loader: 'ts' }).transformSync(readFileSync('security/remaining-2026-12-05/specialist-otp.candidate.ts', 'utf8').replace(/^import .*;$/gm, ''));
  new Function('serve', 'createClient', 'Deno', 'sendOtpSms', source)(
    (h: Handler) => { handler = h; }, () => client,
    { env: { get: () => 'synthetic' } }, () => { throw new Error('No provider calls allowed'); },
  );
  if (!handler) throw new Error('Handler missing');
  const run = async (phone: unknown = '05320000001') => {
    const response = await handler(new Request('https://example.invalid', { method: 'POST', body: JSON.stringify({ action: 'verify', phone, code: options.wrongCode ? '999999' : otp.code }) }));
    return { status: response.status, body: await response.json() };
  };
  return { run, links: () => links, identities, filters };
}
test('correct challenge links only the stored Auth identity', async () => {
  const s = setup(); expect((await s.run()).body.success).toBe(true);
  expect(s.identities).toEqual([owner]); expect(s.links()).toBe(1);
});
test('parallel correct codes create only one link', async () => {
  const s = setup(); const results = await Promise.all([s.run(), s.run()]);
  expect(results.filter(r => r.body.success).length).toBe(1); expect(s.links()).toBe(1);
});
test('used challenge cannot create another link', async () => {
  const s = setup({ used: true }); expect((await s.run()).body.success).toBe(false); expect(s.links()).toBe(0);
});
test('missing stored identity never falls back to phone or email', async () => {
  const s = setup({ missingIdentity: true }); expect((await s.run()).body.success).toBe(false); expect(s.identities).toEqual([]); expect(s.links()).toBe(0);
});
test('inactive specialist is denied', async () => {
  const s = setup({ inactive: true }); expect((await s.run()).body.success).toBe(false); expect(s.links()).toBe(0);
});
test('claim database error is not login success', async () => {
  const s = setup({ claimError: true }); expect((await s.run()).body.success).toBe(false); expect(s.links()).toBe(0);
});
test('Auth lookup error is denied', async () => {
  const s = setup({ authError: true }); expect((await s.run()).body.success).toBe(false); expect(s.links()).toBe(0);
});
test('wrong code does not create a sign-in link', async () => {
  const s = setup({ wrongCode: true }); expect((await s.run()).body.success).toBe(false); expect(s.links()).toBe(0);
});
test('malformed phone is rejected before reading identities', async () => {
  const s = setup(); expect((await s.run({ phone: 'injected' })).status).toBe(400); expect(s.identities).toEqual([]); expect(s.links()).toBe(0);
});
test('caller-editable profile email cannot inject a victim into send lookup', async () => {
  let handler: Handler | undefined;
  let sent = 0;
  const queriedIds: unknown[] = [];
  const client = {
    auth: { admin: { getUserById: async (id: string) => {
      expect(id).toBe(owner); return { data: { user: { id: owner, email: 'owner@example.invalid' } }, error: null };
    } } },
    rpc: async (name: string, args: Record<string, unknown>) => {
      expect(name).toBe('issue_specialist_otp'); expect(args.p_user_id).toBe(owner);
      expect(args.p_phone).toBe('905320000001'); return { data: true, error: null };
    },
    from: (table: string) => {
      let identity: unknown;
      const chain: Record<string, unknown> = {};
      for (const method of ['select', 'limit']) chain[method] = () => chain;
      chain.eq = (key: string, value: unknown) => { if (key === 'user_id') { identity = value; queriedIds.push(value); } return chain; };
      chain.or = () => { throw new Error('Email must never enter query syntax'); };
      chain.then = (ok: (result: unknown) => unknown) => Promise.resolve({
        data: table === 'user_profiles' ? [{ user_id: owner, email: 'bad),email.eq.victim@example.invalid' }]
          : identity === owner ? [{ user_id: owner, email: 'owner@example.invalid' }] : [], error: null,
      }).then(ok);
      return chain;
    },
  };
  const source = new Bun.Transpiler({ loader: 'ts' }).transformSync(readFileSync('security/remaining-2026-12-05/specialist-otp.candidate.ts', 'utf8').replace(/^import .*;$/gm, ''));
  new Function('serve', 'createClient', 'Deno', 'sendOtpSms', source)(
    (h: Handler) => { handler = h; }, () => client, { env: { get: () => 'synthetic' } }, () => { sent++; },
  );
  if (!handler) throw new Error('Missing handler');
  const response = await handler(new Request('https://example.invalid', { method: 'POST', body: JSON.stringify({ action: 'send', phone: '05320000001' }) }));
  expect((await response.json()).success).toBe(true); expect(queriedIds).toEqual([owner]); expect(sent).toBe(1);
});