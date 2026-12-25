import type { FindingSeverity } from "../../types/analysis";

const severityStyles: Record<FindingSeverity, string> = {
  Critical: "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-300",
  High: "border-rose-500/25 bg-rose-500/10 text-rose-300",
  Medium: "border-amber-500/25 bg-amber-500/10 text-amber-300",
  Low: "border-sky-500/25 bg-sky-500/10 text-sky-300",
};

export default function SeverityBadge({
  severity,
}: {
  severity: FindingSeverity;
}) {
  return (
    <span
      className={`inline-flex w-fit rounded-full border px-2.5 py-1 text-[10px] font-semibold ${severityStyles[severity]}`}
    >
      {severity}
    </span>
  );
}
