import { useEffect, useMemo, useState } from "react";
import { BookOpenText, FilePlus2, FlaskConical } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DocumentationCard from "../../components/documentation/DocumentationCard";
import DocumentationEditor from "../../components/documentation/DocumentationEditor";
import DocumentationFilters from "../../components/documentation/DocumentationFilters";
import type {
  DocumentationCategoryFilter,
  DocumentationSortOrder,
  DocumentationStatusFilter,
} from "../../components/documentation/DocumentationFilters";
import DocumentationStats from "../../components/documentation/DocumentationStats";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";
import { useDocumentation } from "../../context/DocumentationContext";
import { useReports } from "../../context/ReportContext";
import { useRepositories } from "../../context/RepositoryContext";
import type { NewDocumentInput } from "../../types/documentation";
import { useAnalyses } from "../../context/AnalysisContext";

export default function DocumentationPage() {
  const { documents, createDocument } = useDocumentation();
  const { repositories } = useRepositories();
  const { reports } = useReports();
  const { analyses } = useAnalyses();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [repositoryId, setRepositoryId] = useState(
    searchParams.get("repositoryId") ?? "all",
  );
  const [category, setCategory] =
    useState<DocumentationCategoryFilter>("all");
  const [status, setStatus] = useState<DocumentationStatusFilter>("all");
  const [sortOrder, setSortOrder] =
    useState<DocumentationSortOrder>("newest");

  const filteredDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return documents
      .filter((document) => {
        const repository = repositories.find(
          (item) => item.id === document.repositoryId,
        );
        const matchesQuery =
          !normalizedQuery ||
          document.title.toLowerCase().includes(normalizedQuery) ||
          repository?.name.toLowerCase().includes(normalizedQuery) ||
          repository?.owner.toLowerCase().includes(normalizedQuery);
        const matchesRepository =
          repositoryId === "all" || document.repositoryId === repositoryId;
        const matchesCategory =
          category === "all" || document.category === category;
        const matchesStatus = status === "all" || document.status === status;
        return (
          matchesQuery && matchesRepository && matchesCategory && matchesStatus
        );
      })
      .sort((left, right) => {
        if (sortOrder === "title") {
          return left.title.localeCompare(right.title);
        }
        if (sortOrder === "status") {
          return left.status.localeCompare(right.status);
        }
        const difference =
          Date.parse(right.updatedAt) - Date.parse(left.updatedAt);
        return sortOrder === "newest" ? difference : -difference;
      });
  }, [category, documents, query, repositories, repositoryId, sortOrder, status]);

  const createOpen = searchParams.get("create") === "1";

  useEffect(() => {
    setRepositoryId(searchParams.get("repositoryId") ?? "all");
  }, [searchParams]);

  function closeCreate() {
    const next = new URLSearchParams(searchParams);
    next.delete("create");
    next.delete("repositoryId");
    setSearchParams(next, { replace: true });
  }

  async function saveNewDocument(value: NewDocumentInput) {
    const document = await createDocument(value);
    closeCreate();
    navigate(`/documentation/${encodeURIComponent(document.id)}`);
  }

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <PageHeader
          className="mb-0"
          description="Manage repository documentation and track its relationship to code analyses and technical reports."
          title="Documentation"
        />
        <button
          className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-accent bg-accent px-3.5 py-2 text-xs font-semibold text-[#091424] transition-colors hover:bg-[#a8d0ff]"
          onClick={() => {
            const next = new URLSearchParams(searchParams);
            next.set("create", "1");
            setSearchParams(next);
          }}
          type="button"
        >
          <FilePlus2 aria-hidden="true" size={15} />
          New Document
        </button>
      </div>

      <div className="mb-5 flex items-start gap-3 rounded-lg border border-[#344966] bg-[#101c2e] px-4 py-3">
        <FlaskConical
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-accent"
          size={15}
        />
        <p className="text-xs leading-5 text-muted">
          Documentation is stored in Code2Report. Document status does not
          indicate GitHub synchronization or automatic generation.
        </p>
      </div>

      <DocumentationStats documents={documents} />
      <DocumentationFilters
        category={category}
        onCategoryChange={setCategory}
        onQueryChange={setQuery}
        onRepositoryChange={setRepositoryId}
        onSortOrderChange={setSortOrder}
        onStatusChange={setStatus}
        query={query}
        repositories={repositories}
        repositoryId={repositoryId}
        sortOrder={sortOrder}
        status={status}
      />

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <h2 className="text-sm font-semibold text-foreground">
            Repository documents
          </h2>
          <p className="mt-1 text-xs text-subtle">
            {filteredDocuments.length}{" "}
            {filteredDocuments.length === 1 ? "document" : "documents"} shown
          </p>
        </div>
        {filteredDocuments.length > 0 ? (
          filteredDocuments.map((document) => (
            <DocumentationCard
              document={document}
              key={document.id}
              report={reports.find(
                (item) => item.id === document.relatedReportId,
              )}
              repository={repositories.find(
                (item) => item.id === document.repositoryId,
              )}
            />
          ))
        ) : (
          <EmptyState
            description={
              documents.length === 0
                ? "Create a documentation record to start tracking repository guidance."
                : "Try a different search or clear the selected filters."
            }
            icon={BookOpenText}
            title={
              documents.length === 0
                ? "No documentation records"
                : "No matching documents"
            }
          />
        )}
      </section>

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div
            aria-label="Create documentation"
            aria-modal="true"
            className="my-auto w-full max-w-4xl"
            role="dialog"
          >
            <DocumentationEditor
              initialRepositoryId={searchParams.get("repositoryId") ?? undefined}
              onCancel={closeCreate}
              onSave={(value) => {
                if ("repositoryId" in value) {
                  saveNewDocument(value);
                }
              }}
              reports={reports}
              analyses={analyses}
              repositories={repositories}
            />
          </div>
        </div>
      )}
    </>
  );
}
