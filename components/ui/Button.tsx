import React from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "sandstone";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function getButtonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  fullWidth = false,
  className = ""
): string {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0";

  const variants: Record<ButtonVariant, string> = {
    primary: "bg-charcoal text-linen hover:bg-sandstone hover:text-espresso",
    secondary: "bg-transparent text-charcoal border border-charcoal hover:bg-charcoal hover:text-linen",
    ghost: "bg-transparent text-charcoal hover:bg-bone",
    danger: "bg-brick text-linen hover:bg-brick/90",
    sandstone: "bg-sandstone text-espresso hover:bg-linen hover:text-espresso",
  };

  const sizes: Record<ButtonSize, string> = {
    sm: "min-h-[38px] px-4 py-1.5 text-xs tracking-wide",
    md: "min-h-[44px] px-6 py-2.5 text-sm",
    lg: "min-h-[48px] px-7 py-3 text-sm tracking-wide",
  };

  return `${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? "w-full" : ""} ${className}`.trim();
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={getButtonClasses(variant, size, fullWidth, className)}
      {...rest}
    />
  );
}

