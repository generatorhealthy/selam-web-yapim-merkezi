export type ContractDateRange = 'all' | '7' | '30' | 'month' | 'custom';
export type ContractTab = 'all' | 'approved' | 'pending' | 'company';
export interface ContractListRow {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  package_name: string;
  customer_type: string;
  status: string;
  created_at: string;
}
export function contractStatus(status: string) {
  if (status === 'approved') return 'Onaylandı';
  if (status === 'completed') return 'Tamamlandı';
  if (status === 'pending') return 'Onay bekliyor';
  return status || 'Belirtilmemiş';
}
export function matchesContractDate(createdAt: string, range: ContractDateRange, from = '', to = '', now = new Date()) {
  if (range === 'all') return true;
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return false;
  const day = (value: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(value);
  const value = day(date);
  if (range === 'custom') return (!from || value >= from) && (!to || value <= to);
  const today = day(now);
  if (range === 'month') return value.slice(0, 7) === today.slice(0, 7) && value <= today;
  const start = new Date(`${today}T00:00:00+03:00`);
  start.setUTCDate(start.getUTCDate() - (Number(range) - 1));
  return value >= day(start) && value <= today;
}
export function matchesContractTab(row: ContractListRow, tab: ContractTab) {
  if (tab === 'company') return row.customer_type === 'company';
  if (tab === 'approved') return ['approved', 'completed'].includes(row.status);
  if (tab === 'pending') return row.status === 'pending';
  return true;
}
export function matchesContractSearch(row: ContractListRow, query: string) {
  const term = query.trim().toLocaleLowerCase('tr-TR');
  return [row.customer_name, row.customer_email, row.customer_phone, row.package_name].some(value => (value || '').toLocaleLowerCase('tr-TR').includes(term));
}