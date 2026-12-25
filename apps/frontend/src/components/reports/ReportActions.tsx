import { Archive, Download, Pencil } from "lucide-react";
import type { TechnicalReport } from "../../types/report";
import { downloadReportMarkdown } from "../../utils/reportMarkdown";

interface ReportActionsProps {
  report: TechnicalReport;
  onEdit?: () => void;
  onArchive?: () => void;
  compact?: boolean;
}

export default function ReportActions({
  report,
  onEdit,
  onArchive,
  compact = false,
}: ReportActionsProps) {
  const base =
    "inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-border px-3 text-xs font-medium text-muted transition hover:border-[#405878] hover:bg-surface-raised hover:text-foreground";
  const iconSize = compact ? 14 : 15;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {onEdit && (
        <button
          aria-label={`Edit ${report.title}`}
          className={base}
          onClick={onEdit}
          title="Edit report"
          type="button"
        >
          <Pencil aria-hidden="true" size={iconSize} />
          {!compact && "Edit"}
        </button>
      )}
      <button
        aria-label={`Download ${report.title} as Markdown`}
        className={base}
        onClick={() => downloadReportMarkdown(report)}
        title="Download Markdown"
        type="button"
      >
        <Download aria-hidden="true" size={iconSize} />
        {!compact && "Download"}
      </button>
      {onArchive && report.status !== "archived" && (
        <button
          aria-label={`Archive ${report.title}`}
          className={base}
          onClick={onArchive}
          title="Archive report"
          type="button"
        >
          <Archive aria-hidden="true" size={iconSize} />
          {!compact && "Archive"}
        </button>
      )}
    </div>
  );
}
