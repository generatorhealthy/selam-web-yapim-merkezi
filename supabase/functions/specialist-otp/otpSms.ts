export function otpSmsPort(env: (name: string) => string | undefined, transport: typeof fetch) {
  return async (phone: string, message: string) => {
    if (!/^05\d{9}$/.test(phone) || !/^Doktorumol giris kodunuz: \d{6} \(5 dakika gecerli\)$/.test(message)) throw new Error('Invalid OTP payload');
    const origin = env('SUPABASE_URL');
    const anon = env('SUPABASE_ANON_KEY');
    const cron = env('CRON_SECRET');
    if (!origin || !anon || !cron) throw new Error('SMS transport unavailable');
    const url = new URL('/functions/v1/send-sms-via-static-proxy', origin);
    if (url.protocol !== 'https:' || url.hostname !== 'irnfwewabogveofwemvg.supabase.co') throw new Error('Invalid SMS origin');
    const response = await transport(url, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${anon}`, 'x-cron-secret': cron },
      body: JSON.stringify({ phone, message }),
    });
    if (!response.ok) throw new Error('SMS delivery not confirmed');
    const result = await response.json();
    if (result?.success !== true) throw new Error('SMS delivery not confirmed');
  };
}
export async function sendOtpSms(phone: string, message: string) {
  return otpSmsPort(name => Deno.env.get(name), fetch)(phone, message);
}
