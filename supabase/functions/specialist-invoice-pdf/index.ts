// Read-only: streams the official BirFatura PDF of an invoiced order to its owner. No DB writes.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { normalizedPaymentEmail } from '../_shared/paymentOwnership.ts';

const BASE = 'https://uygulama.edonustur.com/api/OutEBelgeV2';
const json = (b: unknown, status: number) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function providerHeaders() {
  const k = Deno.env.get('BIRFATURA_API_KEY'), s = Deno.env.get('BIRFATURA_SECRET_KEY'), i = Deno.env.get('BIRFATURA_INTEGRATION_KEY');
  if (!k || !s || !i) return null;
  return { 'Content-Type': 'application/json', 'X-Api-Key': k, 'X-Secret-Key': s, 'X-Integration-Key': i };
}
async function post(path: string, body: unknown, h: Record<string, string>) {
  const r = await fetch(`${BASE}/${path}`, { method: 'POST', headers: h, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`provider_${r.status}`);
  return await r.json();
}
function dayRange(iso: string, offsetDays: number) {
  const d = new Date(iso); d.setUTCDate(d.getUTCDate() + offsetDays);
  const day = d.toISOString().slice(0, 10);
  return { startDateTime: `${day}T00:00:00Z`, endDateTime: `${day}T23:59:59Z` };
}
async function findUuid(invoiceNo: string, invoiceDate: string, h: Record<string, string>) {
  const systemType = invoiceNo.startsWith('EAR') ? 'EARSIV' : 'EFATURA';
  for (const off of [0, -1, 1]) {
    for (let page = 0; page < 5; page++) {
      const d = await post('GetOutBoxDocuments', { systemType, documentType: 'INVOICE', pageNumber: page, ...dayRange(invoiceDate, off) }, h);
      const box = d?.Result?.OutBoxEArchiveDocuments ?? d?.Result?.OutBoxEDocuments;
      const objs: any[] = box?.objects ?? [];
      const hit = objs.find((o) => o?.DocumentNo === invoiceNo);
      if (hit) return { uuid: String(hit.UUID), systemType, cancelled: !!hit.CancelDateTime };
      if (!box || objs.length < (box.limit ?? 200)) break;
    }
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return json({ error: 'Yetkilendirme gerekli' }, 401);
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: { user } } = await db.auth.getUser(token);
  if (!user) return json({ error: 'Geçersiz oturum' }, 401);

  let orderId = '';
  try { orderId = String((await req.json())?.orderId ?? ''); } catch { /* invalid */ }
  if (!UUID_RE.test(orderId)) return json({ error: 'Geçersiz sipariş' }, 400);

  const { data: order } = await db.from('orders')
    .select('id, customer_email, invoice_number, invoice_date, status')
    .eq('id', orderId).maybeSingle();
  if (!order) return json({ error: 'Sipariş bulunamadı' }, 404);

  // Ownership: verified account email or the user's own specialist profile email must equal the order email.
  const owners = new Set<string>();
  const ue = normalizedPaymentEmail(user.email); if (ue) owners.add(ue);
  const { data: sp } = await db.from('specialists').select('email').eq('user_id', user.id).limit(5);
  for (const s of sp ?? []) { const e = normalizedPaymentEmail(s.email); if (e) owners.add(e); }
  const oe = normalizedPaymentEmail(order.customer_email);
  if (!oe || !owners.has(oe)) return json({ error: 'Bu faturaya erişim yetkiniz yok' }, 403);

  if (!order.invoice_number || !order.invoice_date || !/^[A-Z0-9]{16}$/.test(order.invoice_number))
    return json({ error: 'not_ready', message: 'Fatura belgeniz hazırlanıyor.' }, 404);

  const h = providerHeaders();
  if (!h) return json({ error: 'Fatura servisi yapılandırılmamış' }, 503);
  try {
    const doc = await findUuid(order.invoice_number, order.invoice_date, h);
    if (!doc) return json({ error: 'not_ready', message: 'Fatura belgeniz hazırlanıyor.' }, 404);
    const link = await post('GetPDFLinkByUUID', { uuids: [doc.uuid], systemType: doc.systemType }, h);
    const pdfLink = String(link?.Result?.[0]?.pdfLink ?? '');
    if (!pdfLink) return json({ error: 'not_ready', message: 'Fatura belgeniz hazırlanıyor.' }, 404);
    const url = new URL(pdfLink.replace(/^http:/, 'https:'));
    if (url.hostname !== 'uygulama.edonustur.com') return json({ error: 'Beklenmeyen belge adresi' }, 502);
    const pdf = await fetch(url, { signal: AbortSignal.timeout(20000) });
    const bytes = new Uint8Array(await pdf.arrayBuffer());
    if (!pdf.ok || String.fromCharCode(...bytes.slice(0, 4)) !== '%PDF') return json({ error: 'not_ready', message: 'Fatura belgeniz hazırlanıyor.' }, 404);
    return new Response(bytes, { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${order.invoice_number}.pdf"`, 'Cache-Control': 'private, no-store' } });
  } catch (e) {
    console.error('invoice pdf failed', (e as Error).message);
    return json({ error: 'Fatura servisine ulaşılamadı, lütfen daha sonra tekrar deneyin.' }, 502);
  }
});
