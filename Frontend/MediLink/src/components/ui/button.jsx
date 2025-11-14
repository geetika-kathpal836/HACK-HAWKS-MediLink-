import React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-r from-[#00BFA6] to-[#00ACC1] text-white hover:from-[#00ACC1] hover:to-[#00BFA6] shadow-lg hover:shadow-xl hover:shadow-teal-500/50 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md",
        destructive: "bg-gradient-to-r from-[#EF4444] to-[#DC2626] text-white hover:from-[#DC2626] hover:to-[#EF4444] shadow-lg hover:shadow-xl hover:shadow-red-500/50 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60 hover:-translate-y-0.5",
        success: "bg-gradient-to-r from-[#22C55E] to-[#16A34A] text-white hover:from-[#16A34A] hover:to-[#22C55E] shadow-lg hover:shadow-xl hover:shadow-green-500/50 hover:-translate-y-0.5",
        outline: "border-2 border-[#00BFA6] text-[#00BFA6] bg-transparent hover:bg-[#00BFA6]/10 hover:-translate-y-0.5 hover:shadow-md hover:shadow-teal-500/30 dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary: "bg-gradient-to-r from-[#2196F3] to-[#1E88E5] text-white hover:from-[#1E88E5] hover:to-[#2196F3] shadow-lg hover:shadow-xl hover:shadow-blue-500/50 hover:-translate-y-0.5",
        ghost: "hover:bg-[#00BFA6]/10 hover:text-[#00BFA6] hover:-translate-y-0.5 text-foreground dark:hover:bg-accent/50",
        link: "text-[#00BFA6] underline-offset-4 hover:underline hover:text-[#00ACC1]",
        warning: "bg-gradient-to-r from-[#F97316] to-[#EA580C] text-white hover:from-[#EA580C] hover:to-[#F97316] shadow-lg hover:shadow-xl hover:shadow-orange-500/50 hover:-translate-y-0.5",
        info: "bg-gradient-to-r from-[#3B82F6] to-[#2196F3] text-white hover:from-[#2196F3] hover:to-[#3B82F6] shadow-lg hover:shadow-xl hover:shadow-blue-400/50 hover:-translate-y-0.5",
      },
      size: {
        default: "h-10 px-5 py-2 has-[>svg]:px-4",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5 text-xs",
        lg: "h-12 rounded-lg px-8 has-[>svg]:px-6 text-base font-semibold",
        icon: "size-10 rounded-lg",
        xl: "h-14 rounded-xl px-10 has-[>svg]:px-8 text-lg font-bold",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };

