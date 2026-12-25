import { Activity } from "lucide-react";
import type { DashboardActivity } from "../../types/dashboard";
import EmptyState from "../common/EmptyState";
import ActivityItem from "./ActivityItem";

interface RecentActivityProps {
  activities: DashboardActivity[];
  sourcesUnavailable?: boolean;
}

export default function RecentActivity({ activities, sourcesUnavailable = false }: RecentActivityProps) {
  return (
    <section
      aria-labelledby="recent-activity-heading"
      className="overflow-hidden rounded-xl border border-border bg-surface"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-5">
        <div>
          <h2
            className="text-sm font-semibold text-foreground"
            id="recent-activity-heading"
          >
            Recent activity
          </h2>
          <p className="mt-1 text-xs text-subtle">Persisted repository, analysis, report, and documentation records</p>
        </div>
        <Activity aria-hidden="true" className="text-subtle" size={17} />
      </div>
      <div className="px-4 py-4 sm:px-5">
        {sourcesUnavailable && activities.length > 0 && (
          <p className="mb-3 rounded-md border border-amber-800/70 bg-amber-950/30 px-3 py-2 text-[11px] text-amber-200" role="status">
            Some activity sources could not be loaded. Available records are shown.
          </p>
        )}
        {activities.length > 0 ? (
          activities.map((activity) => (
            <ActivityItem activity={activity} key={activity.id} />
          ))
        ) : (
          <EmptyState
            description={sourcesUnavailable ? "Activity is unavailable because one or more database requests failed." : "New repository, analysis, report, and documentation activity will appear here."}
            icon={Activity}
            title="No analysis activity"
          />
        )}
      </div>
    </section>
  );
}
