import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive";

type ButtonProps = ((ButtonHTMLAttributes<HTMLButtonElement> & {
  as?: "button";
}) | (AnchorHTMLAttributes<HTMLAnchorElement> & {
  as: "a";
})) & {
  variant?: ButtonVariant;
};

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  const buttonClassName = `ui-button ui-button-${variant} ${className}`.trim();

  if (props.as === "a") {
    return <a className={buttonClassName} {...props} />;
  }

  return <button className={buttonClassName} {...props} />;
}
