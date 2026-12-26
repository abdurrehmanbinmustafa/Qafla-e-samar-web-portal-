import type { ReactNode } from "react";

type StatusVariant = "loading" | "empty" | "error";

type StatusMessageProps = {
  variant: StatusVariant;
  title: string;
  description: string;
  action?: ReactNode;
};

export function StatusMessage({ variant, title, description, action }: StatusMessageProps) {
  return <div className={`ui-status ui-status-${variant}`} role={variant === "error" ? "alert" : "status"}><span className="ui-status-mark" aria-hidden="true">{variant === "loading" ? "..." : variant === "empty" ? "—" : "!"}</span><div><h3>{title}</h3><p>{description}</p>{action ? <div className="ui-status-action">{action}</div> : null}</div></div>;
}
