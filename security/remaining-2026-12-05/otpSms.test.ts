import { test, expect } from 'bun:test';
import { otpSmsPort } from '../../supabase/functions/specialist-otp/otpSms';
const config: Record<string, string> = { SUPABASE_URL: 'https://irnfwewabogveofwemvg.supabase.co', SUPABASE_ANON_KEY: 'synthetic-anon', CRON_SECRET: 'synthetic-internal' };
const payload = ['05320000001', 'Doktorumol giris kodunuz: 123456 (5 dakika gecerli)'] as const;
test('OTP adapter never forwards service-role caller credentials', async () => {
  let calls = 0;
  await otpSmsPort(name => config[name], async (url, init) => {
    calls++; expect(String(url)).toBe('https://irnfwewabogveofwemvg.supabase.co/functions/v1/send-sms-via-static-proxy');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer synthetic-anon');
    expect(new Headers(init?.headers).get('x-cron-secret')).toBe('synthetic-internal');
    return Response.json({ success: true });
  })(...payload);
  expect(calls).toBe(1);
});
test('missing transport authority never sends', async () => {
  let calls = 0;
  await expect(otpSmsPort(name => name === 'CRON_SECRET' ? undefined : config[name], async () => { calls++; return Response.json({ success: true }); })(...payload)).rejects.toThrow();
  expect(calls).toBe(0);
});
test('provider uncertainty is not retried', async () => {
  let calls = 0;
  await expect(otpSmsPort(name => config[name], async () => { calls++; throw new Error('synthetic timeout'); })(...payload)).rejects.toThrow();
  expect(calls).toBe(1);
});
test('success HTTP with failed delivery is not successful OTP send', async () => {
  await expect(otpSmsPort(name => config[name], async () => Response.json({ success: false }))(...payload)).rejects.toThrow();
});