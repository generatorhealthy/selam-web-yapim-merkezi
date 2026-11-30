import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface PaymentMethodChangeDialogProps {
  open: boolean;
  onClose: () => void;
  currentPaymentMethod?: string | null;
}

/** Switches the signed-in specialist to Garanti BBVA recurring card payment for the remaining months of the contract year. */
export const PaymentMethodChangeDialog = ({ open, onClose }: PaymentMethodChangeDialogProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("garanti-payment", { body: { action: "switch_card" } });
      let message = data?.error as string | undefined;
      if (error && !message) { try { message = (await (error as any).context?.json())?.error; } catch { /* ignore */ } }
      if (error || !data?.action || !data?.fields) throw new Error(message || "Ödeme sayfası açılamadı");
      const form = document.createElement("form");
      form.method = "POST"; form.action = data.action;
      Object.entries(data.fields as Record<string, string>).forEach(([k, v]) => {
        const i = document.createElement("input"); i.type = "hidden"; i.name = k; i.value = v; form.appendChild(i);
      });
      document.body.appendChild(form);
      form.submit();
    } catch (err: any) {
      toast({ title: "İşlem başlatılamadı", description: err.message, variant: "destructive" });
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !loading && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><CreditCard className="w-5 h-5 text-primary" />Kredi Kartı ile Ödemeye Geç</DialogTitle>
          <DialogDescription>
            Bekleyen ayınızın ödemesi kartınızdan alınır; sözleşme yılınızın kalan aylarında aynı tutar her ay otomatik çekilir.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Alert>
            <ShieldCheck className="h-4 w-4" />
            <AlertDescription>Kart bilgileriniz Garanti BBVA'nın güvenli ödeme sayfasında girilir. Sistemimiz hiçbir kart bilgisini saklamaz.</AlertDescription>
          </Alert>
          <div className="bg-muted/40 rounded-lg p-4 space-y-2 text-sm">
            <p className="font-medium">Nasıl çalışır?</p>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
              <li>"Devam Et" butonuna tıklayın</li>
              <li>Garanti BBVA ödeme sayfasında kart bilgilerinizi girip 3D Secure ile onaylayın</li>
              <li>Bu ayın ödemesi alınır, siparişiniz otomatik onaylanır</li>
              <li>Kalan aylarınızda ödeme kartınızdan otomatik çekilir</li>
            </ol>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={onClose} disabled={loading}>İptal</Button>
            <Button onClick={handleStart} disabled={loading}>
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Yönlendiriliyor...</> : "Devam Et"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};
