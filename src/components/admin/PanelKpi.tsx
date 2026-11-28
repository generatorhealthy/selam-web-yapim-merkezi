import type { LucideIcon } from "lucide-react";

export default function PanelKpi({ label, value, detail, icon: Icon, tone = "blue" }: {
  label: string; value: number | string; detail: string; icon: LucideIcon;
  tone?: "blue" | "mint" | "peach" | "lavender" | "rose" | "neutral";
}) {
  return <div className={`ap-kpi ap-tone-${tone}`}>
    <span className="ap-kpi-icon"><Icon size={21} /></span>
    <div className="min-w-0"><p className="ap-kpi-label">{label}</p>
      <strong className="ap-kpi-value">{typeof value === "number" ? value.toLocaleString("tr-TR") : value}</strong>
      <span className="ap-kpi-detail">{detail}</span>
    </div>
  </div>;
}