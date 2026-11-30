import { useEffect, useState } from "react";
import { AlertTriangle, CreditCard, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { BANK_ACCOUNT, overdueOrder } from "@/lib/paymentReminders";

type Order = { status?: string | null; created_at?: string | null; deleted_at?: string | null; amount?: number | null };

export default function PaymentDueBanner({ orders, onChangeCard }: { orders: Order[]; onChangeCard: () => void }) {
  const [cardMissed, setCardMissed] = useState(false);
  const { toast } = useToast();
  useEffect(() => {
    supabase.functions.invoke("garanti-payment", { body: { action: "my_status" } }).then(({ data }) => setCardMissed(!!data?.missed)).catch(() => {});
  }, []);
  const overdue = overdueOrder(orders);
  if (!cardMissed && !overdue) return null;
  const copy = () => navigator.clipboard?.writeText(BANK_ACCOUNT.iban.replace(/\s/g, "")).then(() => toast({ title: "IBAN kopyalandı" }));
  return (
    <section role="alert" className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div className="flex-1 space-y-2 text-sm">
          <h3 className="text-base font-semibold">{cardMissed ? "Kartınızdan aylık abonelik ödemesi tahsil edilemedi" : "Aylık abonelik ödemeniz henüz alınmamıştır"}</h3>
          <p>{cardMissed
            ? "Değerli uzmanımız, bu ayki abonelik ücretiniz kayıtlı kartınızdan çekilemedi. Bu durum kart limiti, kartın süresinin dolması veya bankanızdan kaynaklı bir sebepten olabilir. Kartınızı aşağıdan güncelleyebilir ya da ödemenizi banka havalesi ile yapabilirsiniz."
            : "Değerli uzmanımız, ödeme gününüz geçmiş olmasına rağmen bu ayki abonelik ücretiniz henüz tarafımıza ulaşmamıştır. Profilinizin kesintisiz yayında kalması için ödemenizi aşağıdaki hesaba banka havalesi ile yapmanızı rica ederiz."}
            {overdue?.amount ? <> Ödenecek tutar: <strong>₺{Number(overdue.amount).toLocaleString("tr-TR")}</strong>.</> : null}</p>
          <div className="rounded-xl border border-amber-200 bg-white/70 p-3">
            <p className="font-semibold">{BANK_ACCOUNT.holder}</p>
            <p className="flex flex-wrap items-center gap-2 font-mono">{BANK_ACCOUNT.iban}<Button type="button" size="sm" variant="ghost" className="h-7 px-2" onClick={copy}><Copy className="h-3.5 w-3.5" />Kopyala</Button></p>
          </div>
          <p>Havale sonrasında dekontunuzu bize iletmenizi rica ederiz. Ödemeniz onaylandığında bu uyarı kendiliğinden kalkacaktır.</p>
          <Button type="button" className="pr-primary mt-1" onClick={onChangeCard}><CreditCard className="h-4 w-4" />{cardMissed ? "Kartımı Güncelle" : "Kredi Kartı ile Öde"}</Button>
        </div>
      </div>
    </section>
  );
}
