import { ArrowUpRight, BookOpenText } from "lucide-react";
import { Link } from "react-router-dom";
import type { TechnicalDocument } from "../../types/documentation";
import { formatRelativeTime } from "../../utils/formatDate";
import DocumentationStatusBadge from "./DocumentationStatusBadge";

export default function DocumentationRepositorySection({
  documents,
  repositoryId,
}: {
  documents: TechnicalDocument[];
  repositoryId: string;
}) {
  const recentDocuments = [...documents]
    .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt))
    .slice(0, 4);
  const outdatedCount = documents.filter(
    (document) => document.status === "outdated",
  ).length;

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Repository documentation
          </h2>
          <p className="mt-1 text-xs text-subtle">
            {documents.length} {documents.length === 1 ? "document" : "documents"}
            {" · "}
            {outdatedCount} marked outdated
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            className="text-xs font-medium text-muted hover:text-foreground"
            to={`/documentation?repositoryId=${encodeURIComponent(repositoryId)}&create=1`}
          >
            Add document
          </Link>
          <Link
            className="text-xs font-medium text-accent hover:text-[#b4d7ff]"
            to={`/documentation?repositoryId=${encodeURIComponent(repositoryId)}`}
          >
            View all
          </Link>
        </div>
      </div>
      {recentDocuments.length > 0 ? (
        <div className="divide-y divide-border/70 px-4 sm:px-5">
          {recentDocuments.map((document) => (
            <div
              className="flex flex-wrap items-center justify-between gap-3 py-3"
              key={document.id}
            >
              <div className="min-w-0">
                <Link
                  className="truncate text-xs font-medium text-foreground hover:text-accent"
                  to={`/documentation/${encodeURIComponent(document.id)}`}
                >
                  {document.title}
                </Link>
                <p className="mt-1 text-[10px] text-subtle">
                  Updated {formatRelativeTime(document.updatedAt)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <DocumentationStatusBadge status={document.status} />
                <Link
                  aria-label={`Open ${document.title}`}
                  className="text-muted hover:text-accent"
                  to={`/documentation/${encodeURIComponent(document.id)}`}
                >
                  <ArrowUpRight aria-hidden="true" size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-3 px-5 py-7">
          <BookOpenText aria-hidden="true" className="text-subtle" size={18} />
          <p className="text-xs text-muted">
            No documentation is associated with this repository yet.
          </p>
        </div>
      )}
    </section>
  );
}
