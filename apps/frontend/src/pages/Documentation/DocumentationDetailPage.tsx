import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpenText,
  GitBranch,
  GitCommitHorizontal,
  Pencil,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import DocumentationEditor from "../../components/documentation/DocumentationEditor";
import DocumentationStatusBadge from "../../components/documentation/DocumentationStatusBadge";
import DocumentVersionHistory from "../../components/documentation/DocumentVersionHistory";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";
import MarkdownPreview from "../../components/documentation/MarkdownPreview";
import { documentationCategoryLabels } from "../../data/documentationMockData";
import { useAnalyses } from "../../context/AnalysisContext";
import { useDocumentation } from "../../context/DocumentationContext";
import { useReports } from "../../context/ReportContext";
import { useRepositories } from "../../context/RepositoryContext";
import type { DocumentUpdate } from "../../types/documentation";
import { formatDateTime } from "../../utils/formatDate";

export default function DocumentationDetailPage() {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const { documents, updateDocument, archiveDocument } = useDocumentation();
  const { repositories } = useRepositories();
  const { reports } = useReports();
  const { analyses } = useAnalyses();
  const document = documents.find((item) => item.id === documentId);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    null,
  );

  if (!document) {
    return (
      <>
        <PageHeader
          description="The document may have been removed or its address may be incorrect."
          title="Document not found"
        />
        <Link
          className="inline-flex items-center gap-2 text-sm text-accent hover:text-[#b4d7ff]"
          to="/documentation"
        >
          <ArrowLeft aria-hidden="true" size={15} />
          Back to Documentation
        </Link>
      </>
    );
  }

  const selectedDocumentId = document.id;
  const repository = repositories.find(
    (item) => item.id === document.repositoryId,
  );
  const relatedAnalysis = analyses.find(
    (item) => item.id === document.relatedAnalysisId,
  );
  const relatedReport = reports.find(
    (item) => item.id === document.relatedReportId,
  );
  const selectedVersion = document.versions.find(
    (version) => version.id === selectedVersionId,
  );
  const displayedContent = selectedVersion?.content ?? document.content;

  async function save(update: DocumentUpdate) {
    try {
      await updateDocument(selectedDocumentId, update);
      setIsEditing(false);
      setSelectedVersionId(null);
    } catch {
      // The shared API status notice reports persistence errors.
    }
  }

  if (isEditing) {
    return (
      <>
        <Link
          className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-muted hover:text-foreground"
          to={`/documentation/${encodeURIComponent(document.id)}`}
        >
          <ArrowLeft aria-hidden="true" size={14} />
          Cancel and return
        </Link>
        <DocumentationEditor
          document={document}
          onCancel={() => setIsEditing(false)}
          onSave={(value) => {
            if (!("repositoryId" in value)) {
              save(value);
            }
          }}
          reports={reports}
          analyses={analyses}
          repositories={repositories}
        />
      </>
    );
  }

  return (
    <>
      <Link
        className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-muted hover:text-foreground"
        to="/documentation"
      >
        <ArrowLeft aria-hidden="true" size={14} />
        All documentation
      </Link>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          className="mb-0 min-w-[min(100%,420px)] flex-1"
          description={repository ? `${repository.owner}/${repository.name}` : "Repository unavailable"}
          title={document.title}
        />
        <div className="flex flex-wrap gap-2">
          <button
            className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-medium text-muted hover:bg-surface-raised hover:text-foreground"
            onClick={() => setIsEditing(true)}
            type="button"
          >
            <Pencil aria-hidden="true" size={14} />
            Edit
          </button>
          {document.status !== "archived" && (
            <button
              className="inline-flex min-h-9 items-center rounded-lg border border-border px-3 text-xs font-medium text-muted hover:bg-surface-raised hover:text-foreground"
              onClick={() => {
                void archiveDocument(document.id).then(() => navigate("/documentation")).catch(() => undefined);
              }}
              type="button"
            >
              Archive
            </button>
          )}
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-border bg-surface px-4 py-4">
        <DocumentationStatusBadge status={document.status} />
        <span className="inline-flex items-center gap-2 text-xs text-muted">
          <BookOpenText aria-hidden="true" className="text-subtle" size={14} />
          {documentationCategoryLabels[document.category]}
        </span>
        <span className="inline-flex items-center gap-2 text-xs text-muted">
          <GitBranch aria-hidden="true" className="text-subtle" size={14} />
          {repository ? (
            <Link
              className="hover:text-accent"
              to={`/repositories/${encodeURIComponent(repository.id)}`}
            >
              {repository.name}
            </Link>
          ) : (
            "Repository unavailable"
          )}
        </span>
        <span className="text-xs text-subtle">
          Updated {formatDateTime(document.updatedAt)}
        </span>
        {document.demoRecord && (
          <span className="rounded-full border border-[#344966] bg-[#101c2e] px-2.5 py-1 text-[10px] font-medium text-muted">
            Demo record
          </span>
        )}
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.7fr)]">
        <div className="min-w-0 space-y-5">
          <section className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  {selectedVersion
                    ? `Version ${selectedVersion.versionNumber}`
                    : "Document content"}
                </h2>
                <p className="mt-1 text-xs text-subtle">
                  {selectedVersion
                    ? `Snapshot from ${formatDateTime(selectedVersion.createdAt)}`
                    : "Markdown preview"}
                </p>
              </div>
              {selectedVersion && (
                <button
                  className="text-xs font-medium text-accent hover:text-[#b4d7ff]"
                  onClick={() => setSelectedVersionId(null)}
                  type="button"
                >
                  View current
                </button>
              )}
            </div>
            <div className="p-4 sm:p-5">
              <MarkdownPreview content={displayedContent} />
            </div>
          </section>

          <DocumentVersionHistory
            onSelect={setSelectedVersionId}
            selectedVersionId={selectedVersionId}
            versions={document.versions}
          />
        </div>

        <aside className="space-y-5">
          <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-foreground">
              Source relationships
            </h2>
            <p className="mt-1 text-xs leading-5 text-subtle">
              Linked source records provide context; they do not imply this
              document was synchronized or generated from them.
            </p>
            <dl className="mt-4 space-y-4">
              <div>
                <dt className="text-[10px] font-medium uppercase tracking-wide text-subtle">
                  Repository
                </dt>
                <dd className="mt-1.5 text-xs text-foreground">
                  {repository ? (
                    <Link
                      className="inline-flex items-center gap-1.5 hover:text-accent"
                      to={`/repositories/${encodeURIComponent(repository.id)}`}
                    >
                      {repository.owner}/{repository.name}
                      <ArrowUpRight aria-hidden="true" size={12} />
                    </Link>
                  ) : (
                    "Unavailable"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-medium uppercase tracking-wide text-subtle">
                  Associated commit
                </dt>
                <dd className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-foreground">
                  <GitCommitHorizontal
                    aria-hidden="true"
                    className="text-subtle"
                    size={13}
                  />
                  {document.latestCommitSha ? (
                    <code>{document.latestCommitSha}</code>
                  ) : (
                    "Unavailable"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-medium uppercase tracking-wide text-subtle">
                  Associated analysis
                </dt>
                <dd className="mt-1.5 text-xs text-foreground">
                  {relatedAnalysis ? (
                    <Link
                      className="inline-flex items-start gap-1.5 hover:text-accent"
                      to={`/code-analysis/${encodeURIComponent(relatedAnalysis.id)}`}
                    >
                      <span>
                        {relatedAnalysis.commit_id.slice(0, 8)} —{" "}
                        {relatedAnalysis.commit_message}
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="mt-0.5 shrink-0"
                        size={12}
                      />
                    </Link>
                  ) : (
                    "No analysis associated"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-medium uppercase tracking-wide text-subtle">
                  Associated report
                </dt>
                <dd className="mt-1.5 text-xs text-foreground">
                  {relatedReport ? (
                    <Link
                      className="inline-flex items-start gap-1.5 hover:text-accent"
                      to={`/reports/${encodeURIComponent(relatedReport.id)}`}
                    >
                      <span>{relatedReport.title}</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="mt-0.5 shrink-0"
                        size={12}
                      />
                    </Link>
                  ) : (
                    "No report associated"
                  )}
                </dd>
              </div>
            </dl>
          </section>

          {!relatedAnalysis && !relatedReport && (
            <section className="overflow-hidden rounded-xl border border-border bg-surface">
              <EmptyState
                description="This document has no linked analysis evidence or technical report."
                icon={BookOpenText}
                title="No source records"
              />
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
