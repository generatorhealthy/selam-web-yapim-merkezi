export const TR_MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
export const TR_DAYS_SHORT = ["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];
const TR_DAYS = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];

export const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Pazartesi ile başlayan ay ızgarası; ay dışı hücreler null. */
export function buildMonthGrid(month: Date): (Date | null)[] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = Array(lead).fill(null);
  for (let i = 1; i <= days; i++) cells.push(new Date(month.getFullYear(), month.getMonth(), i));
  while (cells.length % 7) cells.push(null);
  return cells;
}

export function groupSlots(slots: string[]) {
  const h = (t: string) => parseInt(t.split(":")[0], 10);
  return {
    sabah: slots.filter((t) => h(t) < 12),
    ogle: slots.filter((t) => h(t) >= 12 && h(t) < 17),
    aksam: slots.filter((t) => h(t) >= 17),
  };
}

export function formatDayTitle(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return `${d} ${TR_MONTHS[m - 1]} ${TR_DAYS[dt.getDay()]}`;
}

export function endTime(time: string, minutes = 50) {
  const [h, m] = time.split(":").map(Number);
  const t = h * 60 + m + minutes;
  return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

const stamp = (key: string, time: string) => `${key.replace(/-/g, "")}T${time.replace(":", "")}00`;

export function buildIcs({ title, key, time, uid }: { title: string; key: string; time: string; uid: string }) {
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Doktorum Ol//Randevu//TR", "BEGIN:VEVENT",
    `UID:${uid}@doktorumol.com.tr`, `DTSTART;TZID=Europe/Istanbul:${stamp(key, time)}`, `DTEND;TZID=Europe/Istanbul:${stamp(key, endTime(time))}`,
    `SUMMARY:${title}`, "DESCRIPTION:Randevu talebi – uzman onayı bekleniyor", "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

export function googleCalendarUrl({ title, key, time }: { title: string; key: string; time: string }) {
  const q = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${stamp(key, time)}/${stamp(key, endTime(time))}`, ctz: "Europe/Istanbul", details: "Randevu talebi – uzman onayı bekleniyor" });
  return `https://calendar.google.com/calendar/render?${q}`;
}
