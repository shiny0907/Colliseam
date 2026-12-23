"use client";
// On/off switch for settings. A real button with role="switch", so Space and Enter work and screen readers say its state.
import { twMerge } from "tailwind-merge";

type Props = {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
};

export default function Switch({ checked, onChange, label, disabled, className }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={twMerge(
        "relative inline-flex h-6 w-10 shrink-0 items-center rounded-full outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-40",
        checked ? "bg-primary hover:bg-primaryHover" : "bg-blackLighter hover:bg-white/20",
        className,
      )}
    >
      <span className={twMerge("size-5 rounded-full bg-white shadow transition-transform duration-150", checked ? "translate-x-[18px]" : "translate-x-0.5")} />
    </button>
  );
}
