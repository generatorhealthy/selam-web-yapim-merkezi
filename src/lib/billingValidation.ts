/** Official TC Kimlik No checksum: 11 digits, first non-zero, digits 10 and 11 derived from the first nine. */
export function isValidTcNo(v: string): boolean {
  if (!/^[1-9]\d{10}$/.test(v)) return false;
  if (/^(\d)\1{10}$/.test(v)) return false;
  const d = v.split("").map(Number);
  const odd = d[0] + d[2] + d[4] + d[6] + d[8];
  const even = d[1] + d[3] + d[5] + d[7];
  const d10 = (((odd * 7 - even) % 10) + 10) % 10;
  if (d10 !== d[9]) return false;
  return d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}

/** Returns an error message for an address that cannot be a real invoice address, or null when acceptable. */
export function addressProblem(raw: string): string | null {
  const a = raw.trim().replace(/\s+/g, " ");
  if (a.length < 15) return "Adres çok kısa. Mahalle, sokak, bina no ve ilçe yazın.";
  const words = a.split(" ").filter((w) => /\p{L}{2,}/u.test(w));
  if (words.length < 3) return "Adres en az mahalle, sokak ve ilçe bilgisini içermeli.";
  if (!/\d/.test(a)) return "Adreste bina veya kapı numarası bulunmalı.";
  if (/(.)\1{3,}/u.test(a.replace(/\d/g, ""))) return "Adreste tekrarlanan anlamsız karakterler var.";
  const letters = a.toLocaleLowerCase("tr").replace(/[^a-zçğıöşü]/g, "");
  if (letters.length && !/[aeıioöuü]/.test(letters)) return "Lütfen geçerli bir adres yazın.";
  if (/^(asd|qwe|test|deneme|xxx|abc)/i.test(a)) return "Lütfen gerçek fatura adresinizi yazın.";
  return null;
}
