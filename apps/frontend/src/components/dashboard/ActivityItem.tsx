import { ArrowUpRight, BookOpenText, FileCode2, FileText, GitBranch } from "lucide-react";
import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import type { DashboardActivity } from "../../types/dashboard";
import { formatRelativeTime } from "../../utils/formatDate";
import StatusBadge from "../common/StatusBadge";

const activityIcons: Record<DashboardActivity["kind"], LucideIcon> = {
  repository: GitBranch,
  analysis: FileCode2,
  report: FileText,
  document: BookOpenText,
};

export default function ActivityItem({ activity }: { activity: DashboardActivity }) {
  const Icon = activityIcons[activity.kind];
  return (
    <article className="border-b border-border/70 py-4 last:border-b-0 last:pb-0 first:pt-0">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-raised text-muted">
          <Icon aria-hidden="true" size={14} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="text-xs font-semibold text-foreground">{activity.title}</p>
            {activity.status && <StatusBadge status={activity.status} />}
          </div>
          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">{activity.description}</p>
          <div className="mt-2.5 flex items-center justify-between gap-3">
            <time className="text-[10px] text-subtle" dateTime={activity.timestamp}>
              {formatRelativeTime(activity.timestamp)}
            </time>
            <Link
              className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-accent"
              to={activity.href}
            >
              Open record <ArrowUpRight aria-hidden="true" size={13} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
