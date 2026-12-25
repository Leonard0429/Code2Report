import { ChevronDown, FileCode2 } from "lucide-react";
import type { AnalysisFinding } from "../../types/analysis";
import AnalysisValue from "./AnalysisValue";
import SeverityBadge from "./SeverityBadge";

const impacts: { key: keyof AnalysisFinding["impact"]; label: string }[] = [
  { key: "code", label: "Code impact" },
  { key: "architecture", label: "Architecture impact" },
  { key: "api", label: "API impact" },
  { key: "database", label: "Database impact" },
];

export default function FindingCard({
  finding,
  index,
}: {
  finding: AnalysisFinding;
  index: number;
}) {
  const confidence =
    Number.isFinite(finding.confidence) && finding.confidence >= 0
      ? `${Math.round(finding.confidence * 100)}%`
      : "Not provided";

  return (
    <details className="group rounded-xl border border-border bg-surface">
      <summary className="flex cursor-pointer list-none flex-col gap-3 p-4 marker:hidden sm:flex-row sm:items-start sm:justify-between sm:px-5 [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-raised text-muted">
            <FileCode2 aria-hidden="true" size={15} />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-wide text-subtle">
              Finding {index + 1}
              {finding.change_type && ` · ${finding.change_type}`}
            </p>
            <p className="mt-1 text-xs font-medium leading-5 text-foreground">
              {finding.description}
            </p>
            {finding.file && (
              <code className="mt-2 block break-all text-[10px] text-muted">
                {finding.file}
              </code>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 pl-11 sm:pl-0">
          <SeverityBadge severity={finding.severity} />
          <span className="text-[10px] text-subtle">
            {confidence} confidence
          </span>
          <ChevronDown
            aria-hidden="true"
            className="text-subtle transition-transform group-open:rotate-180"
            size={15}
          />
        </div>
      </summary>

      <div className="space-y-4 border-t border-border px-4 py-4 sm:px-5">
        <div className="grid gap-3 sm:grid-cols-2">
          {impacts.map(({ key, label }) => (
            <div
              className="rounded-lg border border-border/70 bg-background p-3"
              key={key}
            >
              <h4 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-subtle">
                {label}
              </h4>
              <p className="whitespace-pre-wrap text-xs leading-5 text-muted">
                {finding.impact[key] || "Not provided in the B01 finding."}
              </p>
            </div>
          ))}
        </div>
        {finding.evidence.length > 0 && (
          <div>
            <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-subtle">
              Supporting evidence
            </h4>
            <ul className="space-y-2">
              {finding.evidence.map((evidence, evidenceIndex) => (
                <li
                  className="rounded-lg border border-border/70 bg-background px-3 py-2.5"
                  key={`${finding.file}-${evidenceIndex}`}
                >
                  <AnalysisValue value={evidence} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </details>
  );
}
