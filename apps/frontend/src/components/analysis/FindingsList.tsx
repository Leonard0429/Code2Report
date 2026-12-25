import { ListChecks } from "lucide-react";
import type { AnalysisFinding } from "../../types/analysis";
import EmptyState from "../common/EmptyState";
import FindingCard from "./FindingCard";

export default function FindingsList({
  findings,
}: {
  findings: AnalysisFinding[];
}) {
  return (
    <section aria-labelledby="consolidated-findings-heading" className="mb-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ListChecks aria-hidden="true" className="text-subtle" size={16} />
          <h2
            className="text-sm font-semibold text-foreground"
            id="consolidated-findings-heading"
          >
            Consolidated findings
          </h2>
        </div>
        <span className="text-xs text-subtle">{findings.length} total</span>
      </div>
      {findings.length > 0 ? (
        <div className="space-y-2.5">
          {findings.map((finding, index) => (
            <FindingCard
              finding={finding}
              index={index}
              key={`${finding.file}-${finding.change_type}-${index}`}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-surface">
          <EmptyState
            description="B01 returned no consolidated findings for this analysis. This does not imply a successful review when specialist agents failed or were unavailable."
            icon={ListChecks}
            title="No consolidated findings"
          />
        </div>
      )}
    </section>
  );
}
