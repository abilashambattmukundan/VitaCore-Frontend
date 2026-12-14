import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

type MetricCardProps = {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down";
  footnote: string;
  icon: ReactNode;
  spark: number[];
};

export function MetricCard({ label, value, change, trend, footnote, icon, spark }: MetricCardProps) {
  return <article className="metric-card surface-panel">
    <div className="metric-top"><span>{label}</span><i>{icon}</i></div>
    <div className="metric-value-row"><strong>{value}</strong><span className={trend === "up" ? "trend trend-up" : "trend trend-down"}>{trend === "up" ? <ArrowUpRight size={13}/> : <ArrowDownRight size={13}/>} {change}</span></div>
    <div className="metric-bottom"><span>{footnote}</span><div className="sparkline" role="img" aria-label={`${label} trend`}>{spark.map((point,index)=><i key={index} style={{height:`${point}px`}}/>)}</div></div>
  </article>;
}