// Builds the BirFatura SendBasicInvoiceFromModel body for a single-line 20% KDV service sale.
export type InvoiceInput = {
  orderId: string; orderDate: string; invoiceDate: string;
  name: string; address: string; city: string; taxNo: string;
  taxOffice?: string; email?: string; phone?: string;
  amount: number; productName: string; paymentType: string; receiverTag?: string;
};

const r2 = (n: number) => Math.round(n * 100) / 100;

// Deterministic ETTN from the order id: a retry for the same order reuses the ETTN,
// so BirFatura/GİB rejects a duplicate instead of issuing a second invoice.
export async function ettnFor(orderId: string): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`doktorumol-invoice:${orderId}`)));
  h[6] = (h[6] & 0x0f) | 0x50; h[8] = (h[8] & 0x3f) | 0x80;
  const x = [...h.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20, 32)}`;
}

export function validTaxNo(t: string) { return /^\d{10,11}$/.test(t) && t !== "11111111111"; }

export function buildInvoice(i: InvoiceInput, ettn: string) {
  const inc = r2(i.amount), exc = r2(inc / 1.2);
  return {
    invoice: {
      orderCode: i.orderId, orderDate: i.orderDate.slice(0, 10), invoiceDate: i.invoiceDate.slice(0, 10),
      invoiceExplanation: "doktorumol.com.tr üyelik hizmeti", isDocumentNoAuto: true, ettn,
      ...(i.receiverTag ? { receiverTag: i.receiverTag } : {}),
      billingName: i.name.trim(), billingAddress: i.address.trim(), billingTown: "", billingCity: i.city.trim(),
      billingMobilePhone: i.phone ?? "", taxOffice: i.taxOffice ?? "", taxNo: i.taxNo, email: i.email ?? "",
      paymentType: i.paymentType, currency: "TRY", currencyRate: 1,
      totalPaidTaxExcluding: exc, totalPaidTaxIncluding: inc,
      productsTotalTaxExcluding: exc, productsTotalTaxIncluding: inc,
      shippingChargeTotalTaxExcluding: 0, shippingChargeTotalTaxIncluding: 0,
      discountTotalTaxExcluding: 0, discountTotalTaxIncluding: 0,
      orderDetails: [{
        productCode: "UYELIK", productName: i.productName, productQuantityType: "Adet", productQuantity: 1,
        vatRate: 20, productUnitPriceTaxExcluding: exc, productUnitPriceTaxIncluding: inc,
        discountUnitTaxExcluding: 0, discountUnitTaxIncluding: 0,
      }],
    },
  };
}
