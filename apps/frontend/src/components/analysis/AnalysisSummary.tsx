import { AlertTriangle, CheckCheck, ListChecks } from "lucide-react";
import type { AnalysisRecord, FindingSeverity } from "../../types/analysis";
import AnalysisStatusBadge from "./AnalysisStatusBadge";
import SeverityBadge from "./SeverityBadge";

const severityOrder: FindingSeverity[] = [
  "Critical",
  "High",
  "Medium",
  "Low",
];

interface AnalysisSummaryProps {
  record: AnalysisRecord;
}

export default function AnalysisSummary({ record }: AnalysisSummaryProps) {
  const severityCounts = record.findings.reduce<
    Partial<Record<FindingSeverity, number>>
  >((counts, finding) => {
    counts[finding.severity] = (counts[finding.severity] ?? 0) + 1;
    return counts;
  }, {});

  const specialists = [
    { key: "agent_2_1", label: "B02 · Code Understanding" },
    { key: "agent_2_2", label: "B03 · Dependency, Architecture & API" },
  ] as const;

  return (
    <section
      aria-labelledby="analysis-summary-heading"
      className="mb-5 overflow-hidden rounded-xl border border-border bg-surface"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
        <div className="flex items-center gap-2">
          <ListChecks aria-hidden="true" className="text-subtle" size={16} />
          <h2
            className="text-sm font-semibold text-foreground"
            id="analysis-summary-heading"
          >
            Analysis summary
          </h2>
        </div>
        <AnalysisStatusBadge status={record.analysis_status} />
      </div>

      <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-subtle">
            Consolidated by Agent B01
          </p>
          <p className="whitespace-pre-wrap text-xs leading-6 text-muted">
            {record.summary || "B01 did not provide a consolidated summary."}
          </p>
          <p className="mt-4 inline-flex items-center gap-2 text-[11px] text-subtle">
            {record.raw_result.metadata.analysis_complete ? (
              <CheckCheck
                aria-hidden="true"
                className="text-emerald-300"
                size={14}
              />
            ) : (
              <AlertTriangle
                aria-hidden="true"
                className="text-amber-300"
                size={14}
              />
            )}
            B01 analysis complete:{" "}
            {record.raw_result.metadata.analysis_complete ? "Yes" : "No"}
          </p>
        </div>

        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-subtle">
            Severity distribution
          </p>
          {record.findings.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {severityOrder.map((severity) => {
                const count = severityCounts[severity] ?? 0;
                return (
                  count > 0 && (
                    <span
                      className="inline-flex items-center gap-1.5"
                      key={severity}
                    >
                      <SeverityBadge severity={severity} />
                      <span className="text-xs text-muted">{count}</span>
                    </span>
                  )
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-muted">No consolidated findings.</p>
          )}
          <div className="mt-4 space-y-2 border-t border-border pt-3">
            {specialists.map(({ key, label }) => (
              <div
                className="flex flex-wrap items-center justify-between gap-2"
                key={key}
              >
                <span className="text-[11px] text-muted">{label}</span>
                <AnalysisStatusBadge
                  status={record.agents[key]?.status ?? "unknown"}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
