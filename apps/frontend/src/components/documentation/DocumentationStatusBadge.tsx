import type { DocumentationStatus } from "../../types/documentation";
import { documentationStatusLabels } from "../../data/documentationMockData";

const styles: Record<DocumentationStatus, string> = {
  up_to_date:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-300 before:bg-emerald-400",
  outdated:
    "border-amber-500/25 bg-amber-500/10 text-amber-300 before:bg-amber-400",
  draft:
    "border-sky-500/25 bg-sky-500/10 text-sky-300 before:bg-sky-400",
  archived:
    "border-border bg-surface-raised text-muted before:bg-subtle",
};

export default function DocumentationStatusBadge({
  status,
}: {
  status: DocumentationStatus;
}) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium before:size-1.5 before:rounded-full ${styles[status]}`}
    >
      {documentationStatusLabels[status]}
    </span>
  );
}
