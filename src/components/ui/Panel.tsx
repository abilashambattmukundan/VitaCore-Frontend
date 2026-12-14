import type { HTMLAttributes, ReactNode } from "react";

type PanelProps = HTMLAttributes<HTMLElement> & { children: ReactNode };

export function Panel({ children, className = "", ...props }: PanelProps) {
  return <section className={`surface-panel ${className}`} {...props}>{children}</section>;
}