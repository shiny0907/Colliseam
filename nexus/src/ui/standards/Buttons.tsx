import React from "react";
export function PrimaryButton({
  children,
  onClick,
  disabled,
  className,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`${disabled ? "disabled" : ""} hover:primaryHover rounded-full bg-primary px-3 py-2 text-base text-white ${className}`}
    >
      {children}
    </button>
  );
}
