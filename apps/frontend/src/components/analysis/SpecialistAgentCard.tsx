import {
  AlertCircle,
  Bot,
  CheckCheck,
  CircleDashed,
  FileCode2,
  Network,
} from "lucide-react";
import type {
  SpecialistAgentResult,
  SpecialistAgentStatus,
} from "../../types/analysis";
import AnalysisStatusBadge from "./AnalysisStatusBadge";
import AnalysisValue from "./AnalysisValue";

interface SpecialistAgentCardProps {
  agentId: "agent_2_1" | "agent_2_2";
  title: string;
  description: string;
  result?: SpecialistAgentResult;
}

function agentStatusDescription(status: SpecialistAgentStatus) {
  switch (status) {
    case "success":
    case "completed":
      return "This specialist returned a result in the B01 payload.";
    case "failed":
      return "This specialist was invoked but did not return a usable result.";
    case "not_implemented":
      return "This specialist is not connected in the workflow run.";
    case "unknown":
      return "The specialist status was not specified in the B01 payload.";
  }
}

function ResultGroup({
  title,
  values,
}: {
  title: string;
  values: unknown[] | undefined;
}) {
  if (!values || values.length === 0) {
    return null;
  }

  return (
    <div>
      <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-subtle">
        {title}
      </h4>
      <ul className="space-y-2">
        {values.map((value, index) => (
          <li
            className="rounded-lg border border-border/70 bg-background px-3 py-2.5"
            key={`${title}-${index}`}
          >
            <AnalysisValue value={value} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SpecialistAgentCard({
  agentId,
  title,
  description,
  result,
}: SpecialistAgentCardProps) {
  const status = result?.status ?? "unknown";
  const b02 = agentId === "agent_2_1";
  const icon = b02 ? FileCode2 : Network;
  const Icon = icon;

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-raised text-accent">
            <Icon aria-hidden="true" size={16} />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-wide text-subtle">
              {agentId.replace("agent_", "Agent ").replace("_", ".")}
            </p>
            <h3 className="mt-0.5 text-sm font-semibold text-foreground">
              {title}
            </h3>
            <p className="mt-1 text-[11px] leading-5 text-muted">
              {description}
            </p>
          </div>
        </div>
        <AnalysisStatusBadge status={status} />
      </div>

      {!result || status === "not_implemented" || status === "unknown" ? (
        <div className="flex items-start gap-2.5 px-4 py-4 sm:px-5">
          <CircleDashed
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-subtle"
            size={15}
          />
          <p className="text-xs leading-5 text-muted">
            {!result
              ? "No specialist result was included in the B01 payload."
              : status === "not_implemented"
                ? "This agent was unavailable for this run. No findings are attributed to it."
                : agentStatusDescription(status)}
          </p>
        </div>
      ) : status === "failed" ? (
        <div className="flex items-start gap-2.5 px-4 py-4 sm:px-5">
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-rose-300"
            size={15}
          />
          <div>
            <p className="text-xs leading-5 text-muted">
              {agentStatusDescription(status)}
            </p>
            {result.error !== null && result.error !== undefined && (
              <div className="mt-2 rounded-lg border border-rose-500/20 bg-rose-500/5 p-3">
                <AnalysisValue value={result.error} />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex items-start gap-2.5">
            <CheckCheck
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-emerald-300"
              size={15}
            />
            <p className="text-xs leading-5 text-muted">
              {result.summary || "No summary was returned by this specialist."}
            </p>
          </div>

          {b02 ? (
            <>
              <ResultGroup title="Changed files" values={result.changed_files} />
              <ResultGroup
                title="Affected functions"
                values={result.affected_functions}
              />
              <ResultGroup
                title="Affected classes"
                values={result.affected_classes}
              />
              <ResultGroup
                title="Code findings"
                values={result.code_findings ?? result.findings}
              />
            </>
          ) : (
            <ResultGroup
              title="Dependency, architecture, API and database findings"
              values={result.findings}
            />
          )}

          <ResultGroup title="Supporting evidence" values={result.evidence} />
          <ResultGroup title="Limitations" values={result.limitations} />

          {!result.changed_files?.length &&
            !result.affected_functions?.length &&
            !result.affected_classes?.length &&
            !result.code_findings?.length &&
            !result.findings?.length &&
            !result.evidence?.length &&
            !result.limitations?.length && (
              <p className="text-xs text-subtle">
                This specialist returned a summary without additional structured
                details.
              </p>
            )}
        </div>
      )}
    </section>
  );
}
