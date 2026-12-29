"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "default"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-disabled disabled:opacity-50",
          variant === "default"
            ? "bg-primary text-primary-foreground hover:bg-primary/90"
            : "",
          variant === "destructive"
            ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
            : "",
          variant === "outline"
            ? "border border-input border-solid bg-transparent hover:bg-accent hover:text-accent-foreground"
            : "",
          variant === "secondary"
            ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            : "",
          variant === "ghost"
            ? "hover:bg-accent hover:text-accent-foreground"
            : "",
          variant === "link"
            ? "underline-offset-4 hover:underline text-primary"
            : "",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          className,
        )}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
