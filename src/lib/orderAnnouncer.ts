// Yeni sipariş geldiğinde kısa bir zil sesi çalar ve müşterinin adını Türkçe seslendirir.
export function orderAnnouncementText(name: string | null | undefined): string {
  const clean = (name ?? "").replace(/\s+/g, " ").trim();
  return clean ? `Yeni sipariş. ${clean} sipariş geçti.` : "Yeni sipariş geçti.";
}

function chime() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.18;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
    window.setTimeout(() => void ctx.close(), 1000);
  } catch { /* ses desteklenmiyor */ }
}

export function announceNewOrder(name: string | null | undefined) {
  chime();
  if (!("speechSynthesis" in window)) return;
  window.setTimeout(() => {
    const u = new SpeechSynthesisUtterance(orderAnnouncementText(name));
    u.lang = "tr-TR";
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith("tr"));
    if (voice) u.voice = voice;
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }, 700);
}
