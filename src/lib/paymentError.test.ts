import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paymentErrorMessage } from './paymentError.ts';

test('ödeme sağlayıcısının HTTP hata gövdesi müşteriye aktarılmaz', async () => {
  const message = await paymentErrorMessage(null, { context: new Response(JSON.stringify({ error: 'PRIVATE_PROVIDER_VALUE' }), { status: 502 }) });
  assert.equal(message.includes('PRIVATE_PROVIDER_VALUE'), false);
});

test('ham sağlayıcı metni müşteriye ulaşmaz', async () => {
  const message = await paymentErrorMessage({ error: 'PRIVATE_PROVIDER_VALUE' }, null);
  assert.equal(message.includes('PRIVATE_PROVIDER_VALUE'), false);
});
