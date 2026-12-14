import type { HTMLAttributes } from "react";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";
export type BadgeProps = HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone };

export function Badge({ tone = "neutral", className = "", ...props }: BadgeProps) {
  return <span className={["vc-badge", `vc-badge--${tone}`, className].filter(Boolean).join(" ")} {...props} />;
}
