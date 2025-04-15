import React from "react";

export function PrimaryButton({
  children,
  disabled,
  className,
  ...props
}: {
  children: React.ReactNode;
  [key: string]: any;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      {...props}
      className={`${disabled ? "disabled cursor-not-allowed opacity-50" : ""} hover:primaryHover rounded-full bg-primary px-3 py-2 text-base text-white ${className}`}
    >
      {children}
    </button>
  );
}

export function RegularButton({
  children,
  disabled,
  className,
  ...props
}: {
  children: React.ReactNode;
  [key: string]: any;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      {...props}
      className={`${disabled ? "disabled cursor-not-allowed opacity-50" : ""} rounded-full px-3 py-2 text-base text-white ${className}`}
    >
      {children}
    </button>
  );
}

export function CancelButton({
  children,
  disabled,
  className,
  ...props
}: {
  children: React.ReactNode;
  [key: string]: any;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      {...props}
      className={`${disabled ? "disabled cursor-not-allowed opacity-50" : ""} hover:blackLighter rounded-full bg-blackLight px-3 py-2 text-base text-white ${className}`}
    >
      {children}
    </button>
  );
}
