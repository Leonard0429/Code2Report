import { Clock3, GitCommitHorizontal } from "lucide-react";
import type { DocumentVersion } from "../../types/documentation";
import { formatDateTime } from "../../utils/formatDate";

interface DocumentVersionHistoryProps {
  versions: DocumentVersion[];
  selectedVersionId: string | null;
  onSelect: (versionId: string | null) => void;
}

export default function DocumentVersionHistory({
  versions,
  selectedVersionId,
  onSelect,
}: DocumentVersionHistoryProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="border-b border-border px-4 py-4">
        <h2 className="text-sm font-semibold text-foreground">Version history</h2>
        <p className="mt-1 text-xs text-subtle">
          Lightweight local snapshots; not Git history
        </p>
      </div>
      <div className="divide-y divide-border/70">
        <button
          aria-pressed={selectedVersionId === null}
          className={`w-full px-4 py-3 text-left transition hover:bg-surface-raised ${selectedVersionId === null ? "bg-[#101c2e]" : ""}`}
          onClick={() => onSelect(null)}
          type="button"
        >
          <span className="block text-xs font-medium text-foreground">
            Current content
          </span>
          <span className="mt-1 block text-[10px] text-subtle">
            Latest saved document
          </span>
        </button>
        {[...versions].reverse().map((version) => (
          <button
            aria-pressed={selectedVersionId === version.id}
            className={`w-full px-4 py-3 text-left transition hover:bg-surface-raised ${selectedVersionId === version.id ? "bg-[#101c2e]" : ""}`}
            key={version.id}
            onClick={() => onSelect(version.id)}
            type="button"
          >
            <span className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-foreground">
                Version {version.versionNumber}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-subtle">
                <Clock3 aria-hidden="true" size={11} />
                {formatDateTime(version.createdAt)}
              </span>
            </span>
            <span className="mt-1 block text-[11px] leading-5 text-muted">
              {version.changeSummary}
            </span>
            <span className="mt-1 inline-flex items-center gap-1.5 text-[10px] text-subtle">
              <GitCommitHorizontal aria-hidden="true" size={11} />
              {version.commitSha
                ? version.commitSha.slice(0, 8)
                : "No associated commit"}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
