import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Tooltip, TooltipTrigger, TooltipContent } from "./tooltip";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tooltip?: string;
  active?: boolean;
  size?: "small" | "toolbar";
  variant?: "ghost" | "subtle";
  shortcut?: string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ tooltip, active, size = "small", variant = "ghost", shortcut, className, children, ...props }, ref) => {
    const base =
      "flex items-center justify-center rounded-md transition-colors duration-150 outline-none cursor-pointer disabled:opacity-30 disabled:cursor-default";
    const dimensions = size === "toolbar"
      ? "size-7 [&>svg]:size-4 focus-visible:ring-2 focus-visible:ring-accent"
      : "size-6";
    const variants = {
      ghost: active
        ? "text-accent bg-accent/12"
        : "text-text-muted hover:text-text-secondary hover:bg-bg-hover/80 active:bg-bg-active/60",
      subtle: active
        ? "text-accent bg-accent/12"
        : "text-text-faint hover:text-text-muted hover:bg-bg-hover/50 active:bg-bg-active/40",
    };

    const button = (
      <button ref={ref} className={`${base} ${dimensions} ${variants[variant]} ${className ?? ""}`} {...props}>
        {children}
      </button>
    );

    if (!tooltip) return button;

    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent>
          {tooltip}
          {shortcut && <span className="ml-1.5 text-text-faint">{shortcut}</span>}
        </TooltipContent>
      </Tooltip>
    );
  },
);
