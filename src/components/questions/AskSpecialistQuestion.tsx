import { useState } from "react";
import { MessageCircleQuestion, ShieldCheck, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { phoneRequest } from "@/lib/appointmentPhone";

/** Uzmana soru: telefon SMS doğrulaması zorunlu; soru admin onayından sonra uzmana görünür. */
export default function AskSpecialistQuestion({ specialistId, specialistName }: { specialistId: string; specialistName: string }) {
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [phone, setPhone] = useState(""), [question, setQuestion] = useState("");
  const [challenge, setChallenge] = useState(""), [code, setCode] = useState("");
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [done, setDone] = useState(false);

  const run = async (fn: () => Promise<void>) => { setBusy(true); setError(""); try { await fn(); } catch (e) { setError(e instanceof Error ? e.message : "İşlem tamamlanamadı."); } finally { setBusy(false); } };
  const valid = name.trim().length >= 2 && /\S+@\S+\.\S+/.test(email) && phone.replace(/\D/g, "").length >= 10 && question.trim().length >= 10;

  const send = () => run(async () => {
    const r = await phoneRequest({ action: "send", phone, name: name.trim(), email: email.trim(), purpose: "question" });
    if (!r.challengeId) throw new Error("Kod gönderilemedi.");
    setChallenge(r.challengeId);
  });
  const submit = () => run(async () => {
    const v = await phoneRequest({ action: "verify", challengeId: challenge, code });
    if (!v.proof) throw new Error("Telefon doğrulanamadı.");
    await phoneRequest({ action: "question", proof: v.proof, specialistId, name: name.trim(), question: question.trim() });
    setDone(true);
  });

  if (done) return (
    <div className="rounded-2xl bg-emerald-50 p-5 text-emerald-800">
      <p className="font-semibold">Sorunuz alındı.</p>
      <p className="text-sm mt-1">Ekibimiz kontrol ettikten sonra sorunuz {specialistName} adlı uzmana iletilecek.</p>
    </div>
  );

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground flex items-center gap-2"><MessageCircleQuestion size={16} /> {specialistName} adlı uzmana sorunuzu iletin. Sorular ekibimizin onayından sonra uzmana ulaşır.</p>
      <div className="grid sm:grid-cols-3 gap-3">
        <Input aria-label="Adınız Soyadınız" placeholder="Adınız Soyadınız" value={name} onChange={e => setName(e.target.value)} maxLength={100} disabled={!!challenge} />
        <Input aria-label="E-posta" type="email" placeholder="E-posta" value={email} onChange={e => setEmail(e.target.value)} maxLength={255} disabled={!!challenge} />
        <Input aria-label="Cep telefonu" inputMode="tel" placeholder="05XX XXX XX XX" value={phone} onChange={e => setPhone(e.target.value)} maxLength={20} disabled={!!challenge} />
      </div>
      <Textarea aria-label="Sorunuz" placeholder="Sorunuzu yazın (en az 10 karakter)" value={question} onChange={e => setQuestion(e.target.value)} maxLength={1000} rows={4} disabled={!!challenge} />
      {!challenge ? (
        <Button onClick={send} disabled={!valid || busy} className="rounded-full"><Send size={16} className="mr-2" />Doğrulama kodu gönder</Button>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <Input aria-label="SMS doğrulama kodu" inputMode="numeric" autoComplete="one-time-code" placeholder="6 haneli kod" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} className="w-40" />
          <Button onClick={submit} disabled={code.length !== 6 || busy} className="rounded-full"><ShieldCheck size={16} className="mr-2" />Doğrula ve soruyu gönder</Button>
          <button type="button" className="text-sm underline text-muted-foreground" onClick={() => { setChallenge(""); setCode(""); }}>Bilgileri düzenle</button>
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <p className="text-xs text-muted-foreground">Acil durumlarda lütfen 112'yi arayın. Bu alan tanı veya tedavi hizmeti değildir.</p>
    </div>
  );
}
