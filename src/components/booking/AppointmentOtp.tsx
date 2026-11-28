import { useEffect, useRef, useState } from "react";
import { ShieldCheck, Send } from "lucide-react";
import { APPOINTMENT_PHONE_ENABLED, phoneRequest } from "@/lib/appointmentPhone";

/** Randevu telefon doğrulaması: AppointmentPhoneVerification ile aynı send/verify akışı, 6 kutulu görünüm. */
export function AppointmentOtp({ phone, name, email, onVerified }: { phone: string; name: string; email: string; onVerified: (proof: string) => void }) {
  const [challenge, setChallenge] = useState("");
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [verified, setVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retryAt, setRetryAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const generation = useRef(0), lock = useRef(false);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => { generation.current += 1; setChallenge(""); setDigits(Array(6).fill("")); setVerified(false); onVerified(""); }, [phone, name, email]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  if (!APPOINTMENT_PHONE_ENABLED) return null;
  const code = digits.join("");

  const send = async () => {
    if (lock.current) return; lock.current = true; setBusy(true); setError(""); const v = generation.current;
    try {
      const r = await phoneRequest({ action: "send", phone, name, email });
      if (v !== generation.current) return;
      if (!r.challengeId) throw new Error("Kod gönderimi doğrulanamadı.");
      setChallenge(r.challengeId); setDigits(Array(6).fill("")); setRetryAt(Date.now() + 60000);
      setTimeout(() => boxes.current[0]?.focus(), 50);
    } catch (e) { setError(e instanceof Error ? e.message : "İşlem tamamlanamadı."); }
    finally { lock.current = false; setBusy(false); }
  };

  const verify = async (value: string) => {
    if (lock.current || value.length !== 6) return; lock.current = true; setBusy(true); setError(""); const v = generation.current;
    try {
      const r = await phoneRequest({ action: "verify", challengeId: challenge, code: value });
      if (v !== generation.current) return;
      if (!r.proof) throw new Error("Telefon doğrulanamadı.");
      setVerified(true); onVerified(r.proof);
    } catch (e) { setError(e instanceof Error ? e.message : "İşlem tamamlanamadı."); }
    finally { lock.current = false; setBusy(false); }
  };

  const setAt = (i: number, raw: string) => {
    const only = raw.replace(/\D/g, "");
    const next = [...digits];
    if (only.length > 1) { only.slice(0, 6 - i).split("").forEach((c, k) => (next[i + k] = c)); }
    else next[i] = only;
    setDigits(next);
    const filled = Math.min(5, i + Math.max(1, only.length));
    if (only) boxes.current[filled]?.focus();
    const joined = next.join("");
    if (joined.length === 6) void verify(joined);
  };

  const canSend = Boolean(phone && name && email);
  const left = Math.max(0, Math.ceil((retryAt - now) / 1000));

  return (
    <div className="ba-otp">
      <div className="ba-otp-head">
        <span className="ba-otp-ic"><ShieldCheck size={20} /></span>
        <div><strong>Telefon doğrulama</strong><p>{verified ? "Telefon numaranız doğrulandı." : "Numaranıza 6 haneli bir kod göndereceğiz."}</p></div>
      </div>
      {verified ? <p className="ba-otp-ok"><ShieldCheck size={16} /> Telefon doğrulandı</p> : !challenge ? (
        <button type="button" className="ba-otp-send" disabled={busy || !canSend} onClick={send}><Send size={16} />{busy ? "Gönderiliyor…" : "SMS kodu gönder"}</button>
      ) : (
        <>
          <div className="ba-otp-boxes" aria-label="SMS doğrulama kodu">
            {digits.map((d, i) => (
              <input key={i} ref={(el) => (boxes.current[i] = el)} value={d} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={6} aria-label={`Kod hanesi ${i + 1}`}
                onChange={(e) => setAt(i, e.target.value)}
                onKeyDown={(e) => { if (e.key === "Backspace" && !d && i > 0) boxes.current[i - 1]?.focus(); }}
                onPaste={(e) => { e.preventDefault(); setAt(0, e.clipboardData.getData("text")); }} disabled={busy} />
            ))}
          </div>
          <button type="button" className="ba-otp-resend" disabled={busy || left > 0} onClick={send}>
            Kodu tekrar gönder{left > 0 && ` ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}
          </button>
          {code.length === 6 && !busy && !verified && <button type="button" className="ba-otp-resend" onClick={() => verify(code)}>Kodu doğrula</button>}
        </>
      )}
      {!canSend && !verified && !challenge && <p className="ba-otp-hint">Kod göndermek için ad soyad, e-posta ve telefonunuzu girin.</p>}
      {error && <p role="alert" className="ba-otp-err">{error}</p>}
    </div>
  );
}
