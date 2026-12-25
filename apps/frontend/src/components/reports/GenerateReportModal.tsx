import { useEffect, useMemo, useState } from "react";
import { FilePlus2, X } from "lucide-react";
import type { FormEvent } from "react";
import type { AnalysisRecord } from "../../types/analysis";
import type { Repository } from "../../types/repository";
import type { NewReportInput, ReportType } from "../../types/report";

interface GenerateReportModalProps {
  repositories: Repository[];
  analyses: AnalysisRecord[];
  initialRepositoryId?: string;
  initialAnalysisId?: string;
  onClose: () => void;
  onGenerate: (input: NewReportInput) => void | Promise<void>;
}

const fieldClass =
  "mt-1.5 h-10 w-full rounded-lg border border-border bg-surface-raised px-3 text-sm text-foreground outline-none focus:border-[#5276a4]";

const typeOptions: { value: ReportType; label: string }[] = [
  { value: "code_change", label: "Code Change Report" },
  { value: "architecture_impact", label: "Architecture Impact Report" },
  { value: "api_database_impact", label: "API and Database Impact Report" },
  { value: "comprehensive", label: "Comprehensive Technical Report" },
];

export default function GenerateReportModal({
  repositories,
  analyses,
  initialRepositoryId,
  initialAnalysisId,
  onClose,
  onGenerate,
}: GenerateReportModalProps) {
  const [repositoryId, setRepositoryId] = useState(
    initialRepositoryId ??
      analyses.find((item) => item.id === initialAnalysisId)?.repository_id ??
      "",
  );
  const matchingAnalyses = useMemo(
    () =>
      analyses.filter(
        (analysis) => analysis.repository_id === repositoryId,
      ),
    [analyses, repositoryId],
  );
  const [analysisId, setAnalysisId] = useState(
    initialAnalysisId &&
      analyses.some(
        (item) =>
          item.id === initialAnalysisId &&
          item.repository_id === repositoryId,
      )
      ? initialAnalysisId
      : "",
  );
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<ReportType>("comprehensive");
  const [error, setError] = useState("");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!matchingAnalyses.some((item) => item.id === analysisId)) {
      setAnalysisId(matchingAnalyses[0]?.id ?? "");
    }
  }, [analysisId, matchingAnalyses]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const repository = repositories.find((item) => item.id === repositoryId);
    const analysis = matchingAnalyses.find((item) => item.id === analysisId);

    if (!title.trim()) {
      setError("Enter a report title.");
      return;
    }
    if (!repository || !analysis) {
      setError("Select a repository and an available commit analysis.");
      return;
    }

    try {
      await onGenerate({
        title: title.trim(),
        description: description.trim(),
        repositoryId: repository.id,
        analysisId: analysis.id,
        type,
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save report.");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="generate-report-title"
        aria-modal="true"
        className="my-auto w-full max-w-xl rounded-2xl border border-border bg-surface shadow-2xl shadow-black/40"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div>
            <div className="mb-2 inline-flex size-9 items-center justify-center rounded-lg border border-[#294064] bg-[#172944] text-accent">
              <FilePlus2 aria-hidden="true" size={17} />
            </div>
            <h2
              className="text-base font-semibold text-foreground"
              id="generate-report-title"
            >
              Generate Technical Report
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              Report sections are composed from the selected B01 demo analysis.
              No external AI service is called.
            </p>
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-md p-1.5 text-subtle hover:bg-surface-raised hover:text-foreground"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={17} />
          </button>
        </div>

        <form className="space-y-4 px-5 py-5 sm:px-6" onSubmit={submit}>
          {error && (
            <p
              className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
              role="alert"
            >
              {error}
            </p>
          )}
          <label className="block text-xs font-medium text-muted">
            Report title <span className="text-rose-300">*</span>
            <input
              autoFocus
              className={fieldClass}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Checkout API impact report"
              value={title}
            />
          </label>
          <label className="block text-xs font-medium text-muted">
            Repository <span className="text-rose-300">*</span>
            <select
              className={fieldClass}
              onChange={(event) => setRepositoryId(event.target.value)}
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
          <label className="block text-xs font-medium text-muted">
            Commit analysis <span className="text-rose-300">*</span>
            <select
              className={fieldClass}
              disabled={matchingAnalyses.length === 0}
              onChange={(event) => setAnalysisId(event.target.value)}
              value={analysisId}
            >
              <option value="">
                {!repositoryId
                  ? "Select a repository first"
                  : matchingAnalyses.length > 0
                    ? "Select an analysis"
                    : "No analysis records for this repository"}
              </option>
              {matchingAnalyses.map((analysis) => (
                <option key={analysis.id} value={analysis.id}>
                  {analysis.commit_id.slice(0, 8)} — {analysis.commit_message}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-muted">
            Report type
            <select
              className={fieldClass}
              onChange={(event) => setType(event.target.value as ReportType)}
              value={type}
            >
              {typeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-medium text-muted">
            Description
            <textarea
              className={`${fieldClass} h-auto min-h-20 resize-y py-2.5`}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Optional context for this report"
              value={description}
            />
          </label>
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <button
              className="min-h-9 rounded-lg border border-border px-3.5 text-xs font-medium text-muted hover:bg-surface-raised hover:text-foreground"
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="min-h-9 rounded-lg border border-accent bg-accent px-3.5 text-xs font-semibold text-[#091424] hover:bg-[#a8d0ff] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={repositories.length === 0 || analyses.length === 0}
              type="submit"
            >
              Generate Demo Report
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
