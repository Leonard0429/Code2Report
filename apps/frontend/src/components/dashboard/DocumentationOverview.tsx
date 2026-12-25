import { ArrowUpRight, BookOpenText, CircleAlert } from "lucide-react";
import { Link } from "react-router-dom";
import type { TechnicalDocument } from "../../types/documentation";
import { formatDate } from "../../utils/formatDate";
import DocumentationStatusBadge from "../documentation/DocumentationStatusBadge";

export default function DocumentationOverview({
  documents,
}: {
  documents: TechnicalDocument[] | null;
}) {
  const records = documents ?? [];
  const outdatedCount = records.filter(
    (document) => document.status === "outdated",
  ).length;
  const upToDateCount = records.filter((document) => document.status === "up_to_date").length;
  const recentDocuments = [...records]
    .filter((document) => document.status !== "archived")
    .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt))
    .slice(0, 3);

  return (
    <section className="mt-5 overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
        <div className="flex items-start gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-raised text-accent">
            <BookOpenText aria-hidden="true" size={16} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Documentation
            </h2>
            <p className="mt-1 text-xs text-subtle">
              {documents === null
                ? "Document data unavailable"
                : `${documents.length} total · ${upToDateCount} up to date · ${outdatedCount} outdated`}
            </p>
          </div>
        </div>
        <Link
          className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:text-[#b4d7ff]"
          to="/documentation"
        >
          Manage documentation
          <ArrowUpRight aria-hidden="true" size={13} />
        </Link>
      </div>
      {documents === null ? (
        <p className="px-5 py-5 text-xs text-amber-200" role="status">
          Documentation could not be loaded from the backend.
        </p>
      ) : outdatedCount > 0 && (
        <div className="flex items-center gap-2 border-b border-border/70 bg-amber-500/[0.04] px-4 py-2.5 text-xs text-amber-200 sm:px-5">
          <CircleAlert aria-hidden="true" size={14} />
          {outdatedCount} document{outdatedCount === 1 ? "" : "s"} marked for
          review
        </div>
      )}
      {documents !== null && recentDocuments.length > 0 ? (
        <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
          {recentDocuments.map((document) => (
            <Link
              className="rounded-lg border border-border bg-background p-3 transition hover:border-[#405878]"
              key={document.id}
              to={`/documentation/${encodeURIComponent(document.id)}`}
            >
              <p className="truncate text-xs font-medium text-foreground">
                {document.title}
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <DocumentationStatusBadge status={document.status} />
                <time
                  className="text-[10px] text-subtle"
                  dateTime={document.updatedAt}
                >
                  {formatDate(document.updatedAt)}
                </time>
              </div>
            </Link>
          ))}
        </div>
      ) : documents !== null && (
        <p className="px-5 py-5 text-xs text-muted">
          No documentation records are available.
        </p>
      )}
    </section>
  );
}
