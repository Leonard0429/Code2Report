import {
  Activity,
  BookOpenText,
  Boxes,
  ChartNoAxesCombined,
  FileCode2,
  FileText,
  GitBranch,
  LayoutDashboard,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { NavLink } from "react-router-dom";

interface NavigationItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigationItems: NavigationItem[] = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Repositories", to: "/repositories", icon: GitBranch },
  { label: "Analysis History", to: "/code-analysis", icon: FileCode2 },
  { label: "Reports", to: "/reports", icon: FileText },
  { label: "Documentation", to: "/documentation", icon: BookOpenText },
  { label: "Agent Activity", to: "/agent-activity", icon: Activity },
  { label: "Architecture", to: "/architecture", icon: Boxes },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      {isOpen && (
        <button
          aria-label="Close navigation menu"
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onClose}
          type="button"
        />
      )}
      <aside
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-sidebar transition-transform duration-200 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl border border-[#294064] bg-[#172944] text-accent">
              <ChartNoAxesCombined aria-hidden="true" size={19} strokeWidth={1.8} />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-foreground">
                Code2Report
              </p>
              <p className="mt-0.5 text-[11px] text-subtle">Developer workspace</p>
            </div>
          </div>
          <button
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-muted hover:bg-surface-raised hover:text-foreground md:hidden"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-6">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-subtle">
            Workspace
          </p>
          {navigationItems.map(({ label, to, icon: Icon }) => (
            <NavLink
              end={to === "/"}
              key={to}
              onClick={onClose}
              to={to}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
                  isActive
                    ? "bg-[#18263c] text-foreground"
                    : "text-muted hover:bg-surface-raised hover:text-foreground"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    aria-hidden="true"
                    className={isActive ? "text-accent" : "text-subtle group-hover:text-muted"}
                    size={17}
                    strokeWidth={1.8}
                  />
                  {label}
                  {isActive && (
                    <span className="ml-auto size-1.5 rounded-full bg-accent" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border px-5 py-4">
          <p className="text-xs font-medium text-muted">Code2Report</p>
          <p className="mt-1 text-[11px] text-subtle">Documentation intelligence</p>
        </div>
      </aside>
    </>
  );
}
