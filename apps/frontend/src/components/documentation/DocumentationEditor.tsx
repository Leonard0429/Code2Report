import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import type { AnalysisRecord } from "../../types/analysis";
import {
  documentationCategoryLabels,
  documentationStatusLabels,
} from "../../data/documentationMockData";
import type { TechnicalReport } from "../../types/report";
import type { Repository } from "../../types/repository";
import type {
  DocumentationCategory,
  DocumentationStatus,
  DocumentUpdate,
  NewDocumentInput,
  TechnicalDocument,
} from "../../types/documentation";
import MarkdownPreview from "./MarkdownPreview";

interface DocumentationEditorProps {
  document?: TechnicalDocument;
  repositories: Repository[];
  reports: TechnicalReport[];
  analyses: AnalysisRecord[];
  initialRepositoryId?: string;
  onCancel: () => void;
  onSave: (value: NewDocumentInput | DocumentUpdate) => void | Promise<void>;
}

const fieldClass =
  "mt-1.5 h-10 w-full rounded-lg border border-border bg-surface-raised px-3 text-sm text-foreground outline-none focus:border-[#5276a4]";
const contentPlaceholder = `# Document title\n\nWrite technical documentation in Markdown.`;

export default function DocumentationEditor({
  document,
  repositories,
  reports: availableReports,
  analyses: availableAnalyses,
  initialRepositoryId,
  onCancel,
  onSave,
}: DocumentationEditorProps) {
  const [title, setTitle] = useState(document?.title ?? "");
  const [repositoryId, setRepositoryId] = useState(
    document?.repositoryId ?? initialRepositoryId ?? "",
  );
  const [category, setCategory] = useState<DocumentationCategory>(
    document?.category ?? "technical",
  );
  const [status, setStatus] = useState<DocumentationStatus>(
    document?.status ?? "draft",
  );
  const [content, setContent] = useState(document?.content ?? "");
  const [relatedAnalysisId, setRelatedAnalysisId] = useState(
    document?.relatedAnalysisId ?? "",
  );
  const [relatedReportId, setRelatedReportId] = useState(
    document?.relatedReportId ?? "",
  );
  const [changeSummary, setChangeSummary] = useState("");
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");

  const analyses = useMemo(
    () =>
      availableAnalyses.filter(
        (analysis) =>
          analysis.repository_id === repositoryId,
      ),
    [availableAnalyses, repositoryId],
  );
  const reports = useMemo(
    () =>
      availableReports.filter(
        (report) => report.repositoryId === repositoryId,
      ),
    [availableReports, repositoryId],
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      setError("Enter a document title.");
      return;
    }
    if (!repositoryId) {
      setError("Select a repository.");
      return;
    }
    if (!content.trim()) {
      setError("Add some Markdown content before saving.");
      return;
    }

    try {
      if (document) {
        await onSave({
        title: title.trim(),
        category,
        status,
        content,
        relatedAnalysisId: relatedAnalysisId || null,
        relatedReportId: relatedReportId || null,
        changeSummary,
        });
      } else {
        await onSave({
        title: title.trim(),
        repositoryId,
        category,
        status,
        content,
        relatedAnalysisId: relatedAnalysisId || null,
        relatedReportId: relatedReportId || null,
        });
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save documentation.");
    }
  }

  return (
    <form
      className="rounded-xl border border-border bg-surface p-4 sm:p-5"
      onSubmit={submit}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            {document ? "Edit documentation" : "New documentation"}
          </h2>
          <p className="mt-1 text-xs text-subtle">
            Changes are stored in Code2Report and do not sync to GitHub.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            className="min-h-9 rounded-lg border border-border px-3 text-xs font-medium text-muted hover:bg-surface-raised hover:text-foreground"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="min-h-9 rounded-lg bg-accent px-3 text-xs font-semibold text-[#07111e] hover:bg-[#b4d7ff]"
            type="submit"
          >
            Save Document
          </button>
        </div>
      </div>
      {error && (
        <p className="mb-4 text-xs text-rose-300" role="alert">
          {error}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-xs font-medium text-muted">
          Document title
          <input
            className={fieldClass}
            onChange={(event) => setTitle(event.target.value)}
            value={title}
          />
        </label>
        <label className="text-xs font-medium text-muted">
          Repository
          <select
            className={fieldClass}
            disabled={Boolean(document)}
            onChange={(event) => {
              setRepositoryId(event.target.value);
              setRelatedAnalysisId("");
              setRelatedReportId("");
            }}
            value={repositoryId}
          >
            <option value="">Select a repository</option>
            {repositories.map((repository) => (
              <option key={repository.id} value={repository.id}>
                {repository.owner}/{repository.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-muted">
          Category
          <select
            className={fieldClass}
            onChange={(event) =>
              setCategory(event.target.value as DocumentationCategory)
            }
            value={category}
          >
            {Object.entries(documentationCategoryLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-muted">
          Status
          <select
            className={fieldClass}
            onChange={(event) =>
              setStatus(event.target.value as DocumentationStatus)
            }
            value={status}
          >
            {Object.entries(documentationStatusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-muted">
          Related analysis
          <select
            className={fieldClass}
            onChange={(event) => setRelatedAnalysisId(event.target.value)}
            value={relatedAnalysisId}
          >
            <option value="">No associated analysis</option>
            {analyses.map((analysis) => (
              <option key={analysis.id} value={analysis.id}>
                {analysis.commit_id.slice(0, 8)} — {analysis.commit_message}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-muted">
          Related report
          <select
            className={fieldClass}
            onChange={(event) => setRelatedReportId(event.target.value)}
            value={relatedReportId}
          >
            <option value="">No associated report</option>
            {reports.map((report) => (
              <option key={report.id} value={report.id}>
                {report.title}
              </option>
            ))}
          </select>
        </label>
        {document && (
          <label className="text-xs font-medium text-muted md:col-span-2">
            Change summary
            <input
              className={fieldClass}
              onChange={(event) => setChangeSummary(event.target.value)}
              placeholder="Optional note for this saved version"
              value={changeSummary}
            />
          </label>
        )}
      </div>
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <label
            className="text-xs font-medium text-muted"
            htmlFor="documentation-markdown"
          >
            Markdown content
          </label>
          <div
            aria-label="Markdown editor mode"
            className="inline-flex rounded-lg border border-border bg-background p-0.5"
          >
            <button
              aria-pressed={!preview}
              className={`rounded-md px-2.5 py-1 text-[11px] ${preview ? "text-subtle" : "bg-surface-raised text-foreground"}`}
              onClick={() => setPreview(false)}
              type="button"
            >
              Write
            </button>
            <button
              aria-pressed={preview}
              className={`rounded-md px-2.5 py-1 text-[11px] ${preview ? "bg-surface-raised text-foreground" : "text-subtle"}`}
              onClick={() => setPreview(true)}
              type="button"
            >
              Preview
            </button>
          </div>
        </div>
        {preview ? (
          <MarkdownPreview content={content} />
        ) : (
          <textarea
            className="min-h-72 w-full resize-y rounded-lg border border-border bg-background px-4 py-3 font-mono text-xs leading-6 text-foreground outline-none placeholder:text-subtle focus:border-[#5276a4]"
            id="documentation-markdown"
            onChange={(event) => setContent(event.target.value)}
            placeholder={contentPlaceholder}
            value={content}
          />
        )}
      </div>
    </form>
  );
}
