import React from "react";
import { twMerge } from "tailwind-merge";

// The team's button names, drawn with the design system (ds-btn classes in app/globals.css).
type Props = { children: React.ReactNode; disabled?: boolean; className?: string; [key: string]: any };

export function PrimaryButton({ children, disabled, className, ...props }: Props) {
  return (
    <button {...props} disabled={disabled} className={twMerge("ds-btn ds-btn-primary", className)}>
      {children}
    </button>
  );
}

export function RegularButton({ children, disabled, className, ...props }: Props) {
  return (
    <button {...props} disabled={disabled} className={twMerge("ds-btn ds-btn-ghost", className)}>
      {children}
    </button>
  );
}

export function CancelButton({ children, disabled, className, ...props }: Props) {
  return (
    <button {...props} disabled={disabled} className={twMerge("ds-btn ds-btn-tertiary", className)}>
      {children}
    </button>
  );
}
