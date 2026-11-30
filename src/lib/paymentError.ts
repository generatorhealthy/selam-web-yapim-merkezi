/** Provider details and HTTP error bodies never reach customer-facing messages. */
export async function paymentErrorMessage(_data: unknown, _error: unknown): Promise<string> {
  return 'İşlem doğrulanamadı. Yeniden ödeme yapmadan önce destek hattından durumunuzu teyit edin.';
}
