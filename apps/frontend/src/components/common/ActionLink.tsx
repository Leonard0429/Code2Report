import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

type ActionLinkVariant = "primary" | "secondary" | "subtle";

interface ActionLinkProps {
  to: string;
  children: React.ReactNode;
  icon?: LucideIcon;
  variant?: ActionLinkVariant;
  className?: string;
}

const variantClasses: Record<ActionLinkVariant, string> = {
  primary:
    "border border-accent bg-accent text-[#091424] hover:border-[#a8d0ff] hover:bg-[#a8d0ff]",
  secondary:
    "border border-border bg-surface-raised text-foreground hover:border-[#344966] hover:bg-[#192943]",
  subtle: "text-muted hover:bg-surface-raised hover:text-foreground",
};

export default function ActionLink({
  to,
  children,
  icon: Icon,
  variant = "secondary",
  className = "",
}: ActionLinkProps) {
  return (
    <Link
      className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${variantClasses[variant]} ${className}`}
      to={to}
    >
      {Icon && <Icon aria-hidden="true" size={15} strokeWidth={2} />}
      {children}
    </Link>
  );
}
