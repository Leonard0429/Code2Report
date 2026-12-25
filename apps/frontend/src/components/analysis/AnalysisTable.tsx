import { ArrowUpRight, GitCommitHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import type { AnalysisRecord, FindingSeverity } from "../../types/analysis";
import { formatDateTime } from "../../utils/formatDate";
import AnalysisStatusBadge from "./AnalysisStatusBadge";
import SeverityBadge from "./SeverityBadge";

const severityRank: Record<FindingSeverity, number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

export function getHighestSeverity(
  record: AnalysisRecord,
): FindingSeverity | null {
  return record.findings.reduce<FindingSeverity | null>(
    (highest, finding) =>
      !highest || severityRank[finding.severity] > severityRank[highest]
        ? finding.severity
        : highest,
    null,
  );
}

interface AnalysisTableProps {
  records: AnalysisRecord[];
}

export default function AnalysisTable({ records }: AnalysisTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] border-collapse text-left">
        <thead>
          <tr className="border-b border-border bg-[#0d1728] text-[10px] font-medium uppercase tracking-wide text-subtle">
            <th className="px-4 py-3">Repository / Commit</th>
            <th className="px-4 py-3">Author / Time</th>
            <th className="px-4 py-3">Analysis status</th>
            <th className="px-4 py-3">Findings</th>
            <th className="px-4 py-3">Highest severity</th>
            <th className="px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {records.map((record) => {
            const repositoryName = record.repository.split("/").at(-1) ?? record.repository;
            const timestamp =
              record.commit_information.timestamp ?? record.generated_at;
            const highestSeverity = getHighestSeverity(record);

            return (
              <tr className="align-top hover:bg-surface-raised/40" key={record.id}>
                <td className="max-w-[360px] px-4 py-4">
                  <Link
                    className="text-xs font-semibold text-foreground hover:text-accent"
                    to={`/repositories/${encodeURIComponent(record.repository_id)}`}
                  >
                    {repositoryName}
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-xs text-muted">
                    {record.commit_message}
                  </p>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-[10px] text-subtle">
                    <GitCommitHorizontal aria-hidden="true" size={12} />
                    <code>{record.commit_id.slice(0, 7)}</code>
                  </p>
                </td>
                <td className="whitespace-nowrap px-4 py-4">
                  <p className="text-xs text-foreground">
                    {record.commit_information.author ?? "Author unavailable"}
                  </p>
                  <time
                    className="mt-1.5 block text-[10px] text-subtle"
                    dateTime={timestamp}
                  >
                    {formatDateTime(timestamp)}
                  </time>
                </td>
                <td className="px-4 py-4">
                  <AnalysisStatusBadge status={record.analysis_status} />
                </td>
                <td className="px-4 py-4 text-xs text-foreground">
                  {record.findings.length}
                </td>
                <td className="px-4 py-4">
                  {highestSeverity ? (
                    <SeverityBadge severity={highestSeverity} />
                  ) : (
                    <span className="text-xs text-subtle">No findings</span>
                  )}
                </td>
                <td className="px-4 py-4 text-right">
                  <Link
                    aria-label={`View analysis details for ${repositoryName}, commit ${record.commit_id.slice(0, 7)}`}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-accent hover:text-[#b4d7ff]"
                    to={`/code-analysis/${encodeURIComponent(record.id)}`}
                  >
                    View details
                    <ArrowUpRight aria-hidden="true" size={13} />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
