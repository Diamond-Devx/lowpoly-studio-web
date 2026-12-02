"use client";

import React from "react";
import { motion, HTMLMotionProps, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    const prefersReducedMotion = useReducedMotion();

    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-50 select-none";

    const variants = {
      primary:
        "bg-accent text-white shadow-glow hover:bg-accent-hover active:brightness-95",
      secondary:
        "bg-surface-2 text-text hover:bg-surface border border-border hover:border-accent/40",
      outline:
        "border border-border bg-transparent text-text hover:border-accent hover:text-accent hover:bg-surface/50",
      ghost:
        "bg-transparent text-text-muted hover:text-text hover:bg-surface-2/60",
    };

    const sizes = {
      sm: "h-9 px-4 text-xs rounded-full gap-1.5",
      md: "h-11 px-6 text-sm rounded-full gap-2",
      lg: "h-[52px] px-8 text-base rounded-full gap-2.5",
    };

    return (
      <motion.button
        ref={ref}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
