import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import LegalShell from "@/components/legal/LegalShell";
import { supabase } from "@/integrations/supabase/client";
import { sanitizeRichHtml } from "@/utils/sanitize";

const DistanceSalesContract = () => {
  const [html, setHtml] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    supabase
      .from("form_contents")
      .select("content")
      .eq("form_type", "pre_info")
      .maybeSingle()
      .then(({ data, error }) => {
        if (error || !data?.content) setFailed(true);
        else setHtml(sanitizeRichHtml(data.content).replace(/&nbsp;|\u00a0/g, " ").replace(/<p>\s*<\/p>/g, ""));
      });
  }, []);

  return (
    <>
      <Helmet>
        <title>Mesafeli Satış Sözleşmesi - Doktorum Ol</title>
        <meta name="description" content="Doktorum Ol üyelik hizmetlerine ilişkin mesafeli satış sözleşmesi, ücret, cayma, iptal ve iade koşulları." />
      </Helmet>
      <LegalShell title="Mesafeli Satış Sözleşmesi">
        <p className="text-sm text-gray-500">Satın alma sırasında kişi ve paket bilgileriniz bu metne eklenerek onayınıza sunulur.</p>
        {html ? (
                <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: html }} />
              ) : failed ? (
                <p className="text-center">Sözleşme metni şu an yüklenemedi. Lütfen info@doktorumol.com.tr adresinden bize ulaşın.</p>
              ) : (
                <div className="space-y-3">{[...Array(8)].map((_, i) => <div key={i} className="h-4 bg-gray-100 rounded animate-pulse" />)}</div>
              )}
      </LegalShell>
    </>
  );
};

export default DistanceSalesContract;
