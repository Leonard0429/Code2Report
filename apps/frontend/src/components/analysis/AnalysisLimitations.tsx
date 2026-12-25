import { AlertTriangle } from "lucide-react";
import type { AnalysisRecord } from "../../types/analysis";
import AnalysisValue, { formatAnalysisValue } from "./AnalysisValue";

interface LimitationItem {
  id: string;
  sources: string[];
  value: unknown;
}

function collectLimitations(record: AnalysisRecord): LimitationItem[] {
  const items = new Map<string, LimitationItem>();
  const addLimitation = (source: string, value: unknown) => {
    const key = formatAnalysisValue(value);
    const existing = items.get(key);

    if (existing) {
      if (!existing.sources.includes(source)) {
        existing.sources.push(source);
      }
      return;
    }

    items.set(key, {
      id: `limitation-${items.size}`,
      sources: [source],
      value,
    });
  };

  record.limitations.forEach((value) => {
    addLimitation(`B01 orchestrator`, value);
  });

  record.raw_result.metadata.limitations.forEach((value) => {
    addLimitation("B01 metadata", value);
  });

  Object.entries(record.agents).forEach(([agentId, result]) => {
    result?.limitations?.forEach((value) => {
      addLimitation(agentId.toUpperCase(), value);
    });

    if (result?.status === "failed" && result.error !== null && result.error !== undefined) {
      addLimitation(agentId.toUpperCase(), result.error);
    }

    if (result?.status === "not_implemented") {
      addLimitation(
        agentId.toUpperCase(),
        "Specialist agent was not implemented for this workflow run.",
      );
    }
  });

  return [...items.values()];
}

export default function AnalysisLimitations({
  record,
}: {
  record: AnalysisRecord;
}) {
  const limitations = collectLimitations(record);

  return (
    <section
      aria-labelledby="analysis-limitations-heading"
      className={`overflow-hidden rounded-xl border ${
        limitations.length > 0
          ? "border-amber-500/20 bg-[#171829]"
          : "border-border bg-surface"
      }`}
    >
      <div className="flex items-center gap-2 border-b border-border/70 px-4 py-4 sm:px-5">
        <AlertTriangle
          aria-hidden="true"
          className={limitations.length > 0 ? "text-amber-300" : "text-subtle"}
          size={16}
        />
        <h2
          className="text-sm font-semibold text-foreground"
          id="analysis-limitations-heading"
        >
          Analysis limitations
        </h2>
        <span className="ml-auto text-[10px] text-subtle">
          {limitations.length} reported
        </span>
      </div>
      {limitations.length > 0 ? (
        <ul className="divide-y divide-border/70 px-4 sm:px-5">
          {limitations.map(({ id, sources, value }) => (
            <li
              className="flex flex-col gap-1.5 py-3 sm:flex-row sm:gap-4"
              key={id}
            >
              <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-amber-200/80">
                {sources.join(" · ")}
              </span>
              <AnalysisValue value={value} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-4 py-4 text-xs leading-5 text-muted sm:px-5">
          No limitations were reported in the B01 response or its specialist
          results.
        </p>
      )}
    </section>
  );
}
