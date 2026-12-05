import { packageDisplayName } from "../_shared/packageDisplayName.ts";
// Issues an e-Arşiv / e-Fatura sales invoice for an approved order via BirFatura OutEBelgeV2.
// Admin-only. Never re-issues: skips orders with a real invoice number; deterministic ETTN blocks duplicates.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { verifyAdminOrCron } from '../_shared/adminAuth.ts';
import { buildInvoice, ettnFor, validTaxNo, type InvoiceInput } from '../_shared/birfaturaInvoice.ts';

const BASE = 'https://uygulama.edonustur.com/api/OutEBelgeV2';
const TEST_TOKEN = ''; // test mode disabled
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const REAL = /^[A-Z0-9]{16}$/;

function hdr() {
  const k = Deno.env.get('BIRFATURA_API_KEY'), s = Deno.env.get('BIRFATURA_SECRET_KEY'), i = Deno.env.get('BIRFATURA_INTEGRATION_KEY');
  if (!k || !s || !i) throw new Error('birfatura_keys_missing');
  return { 'Content-Type': 'application/json', 'User-Agent': 'doktorumol', 'X-Api-Key': k, 'X-Secret-Key': s, 'X-Integration-Key': i };
}
async function post(path: string, body: unknown) {
  const r = await fetch(`${BASE}/${path}`, { method: 'POST', headers: hdr(), body: JSON.stringify(body), signal: AbortSignal.timeout(45000) });
  const t = await r.text(); let j: any = null; try { j = JSON.parse(t); } catch { /* text */ }
  return { ok: r.ok, status: r.status, j, t: t.slice(0, 800) };
}
async function receiverTagFor(taxNo: string): Promise<string | undefined> {
  const r = await post('GetUserPK', { kn: taxNo });
  const list = r.j?.Result; const first = Array.isArray(list) ? list[0] : list;
  const tag = first?.name ?? first?.identifier;
  return typeof tag === 'string' && tag.startsWith('urn:') ? tag : undefined;
}
async function issue(input: InvoiceInput) {
  if (!validTaxNo(input.taxNo)) return { ok: false, error: 'gecersiz_tc_vkn' };
  if (input.address.trim().length < 3 || input.city.trim().length < 2) return { ok: false, error: 'adres_eksik' };
  const receiverTag = await receiverTagFor(input.taxNo).catch(() => undefined);
  const body = buildInvoice({ ...input, receiverTag }, await ettnFor(input.orderId));
  const r = await post('SendBasicInvoiceFromModel', body);
  if (!r.ok || r.j?.Success !== true) return { ok: false, error: 'birfatura_red', status: r.status, details: r.j?.Message ?? r.t };
  return { ok: true, invoiceNo: r.j.Result?.invoiceNo, pdfLink: r.j.Result?.pdfLink, ettn: body.invoice.ettn, efatura: !!receiverTag };
}

const OrderBody = z.object({ orderId: z.string().uuid() });
const TestBody = z.object({ test: z.object({ name: z.string().min(3), taxNo: z.string(), address: z.string(), city: z.string(), amount: z.number().positive().max(10) }) });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const raw = await req.json().catch(() => null);
  try {
    const t = TestBody.safeParse(raw);
    if (t.success) {
      if (!TEST_TOKEN || req.headers.get('x-test-token') !== TEST_TOKEN) return json({ error: 'forbidden' }, 403);
      const now = new Date().toISOString();
      return json(await issue({ orderId: `test-${t.data.test.taxNo}-${now.slice(0, 10)}`, orderDate: now, invoiceDate: now, ...t.data.test, productName: 'Deneme - Expert OS üyelik hizmeti', paymentType: 'Kredi Kartı' }));
    }
    const auth = await verifyAdminOrCron(req, ['admin']);
    if (!auth.ok) return json({ error: auth.error }, auth.status);
    const p = OrderBody.safeParse(raw);
    if (!p.success) return json({ error: p.error.flatten().fieldErrors }, 400);
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: o } = await db.from('orders').select('id,status,deleted_at,invoice_number,customer_name,customer_tc_no,company_name,company_tax_no,company_tax_office,customer_address,customer_city,customer_email,customer_phone,amount,package_name,payment_method,created_at,approved_at').eq('id', p.data.orderId).maybeSingle();
    if (!o || o.deleted_at) return json({ error: 'siparis_yok' }, 404);
    if (!['approved', 'completed'].includes(o.status)) return json({ error: 'siparis_onayli_degil' }, 409);
    if (o.invoice_number && REAL.test(o.invoice_number)) return json({ ok: true, skipped: true, invoiceNo: o.invoice_number });
    const corp = !!o.company_tax_no;
    const res = await issue({
      orderId: o.id, orderDate: o.created_at, invoiceDate: new Date().toISOString(),
      name: corp ? (o.company_name || o.customer_name) : o.customer_name, taxNo: (corp ? o.company_tax_no : o.customer_tc_no) || '',
      taxOffice: o.company_tax_office || '', address: o.customer_address || '', city: o.customer_city || '',
      email: o.customer_email || '', phone: o.customer_phone || '', amount: Number(o.amount),
      productName: packageDisplayName(o.package_name) || 'Expert OS üyelik hizmeti',
      paymentType: o.payment_method === 'credit_card' ? 'Kredi Kartı' : 'Banka EFT-Havale',
    });
    if (res.ok && res.invoiceNo && REAL.test(res.invoiceNo)) {
      await db.from('orders').update({ invoice_number: res.invoiceNo, invoice_date: new Date().toISOString(), invoice_sent: true }).eq('id', o.id);
    }
    return json(res, res.ok ? 200 : 422);
  } catch (e) {
    console.error('issue-invoice failed', (e as Error).message);
    return json({ ok: false, error: 'sunucu_hatasi' }, 500);
  }
});
