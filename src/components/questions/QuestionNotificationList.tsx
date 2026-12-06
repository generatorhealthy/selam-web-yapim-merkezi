import { Bell, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

type Notice = { id: string; created_at: string; read_at: string | null };
export default function QuestionNotificationList({ notices, onOpen }: { notices: Notice[]; onOpen: (notice: Notice) => void }) {
  if (!notices.length) return null;
  return <section className="pr-card mt-5">
    <div className="pr-card-head"><h3 className="flex items-center gap-2"><Bell size={17} />Soru Bildirimleri</h3><span className="pr-badge pr-soft">{notices.filter(n => !n.read_at).length} yeni</span></div>
    <div className="dp-card-body">{notices.slice(0, 5).map(n => <Button key={n.id} variant="ghost" className="w-full h-auto justify-start whitespace-normal py-3 text-left" onClick={() => onOpen(n)}>
      <MessageSquare size={17} className="shrink-0" /><span className="min-w-0 flex-1"><span className="block">Yönetim tarafından onaylanan yeni bir sorunuz var.</span><span className="block text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString("tr-TR")}</span></span>{!n.read_at && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />}
    </Button>)}</div>
  </section>;
}