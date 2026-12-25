import { useState } from "react";
import type { ReportStatus, ReportUpdate, TechnicalReport } from "../../types/report";

interface ReportEditorProps {
  report: TechnicalReport;
  onCancel: () => void;
  onSave: (update: ReportUpdate) => void | Promise<void>;
}

const inputClass =
  "mt-1.5 w-full rounded-lg border border-border bg-surface-raised px-3 py-2.5 text-sm text-foreground outline-none focus:border-[#5276a4]";

export default function ReportEditor({
  report,
  onCancel,
  onSave,
}: ReportEditorProps) {
  const [title, setTitle] = useState(report.title);
  const [description, setDescription] = useState(report.description);
  const [status, setStatus] = useState<ReportStatus>(report.status);
  const [sections, setSections] = useState(report.sections);
  const [error, setError] = useState("");

  async function save() {
    if (!title.trim()) {
      setError("Enter a report title.");
      return;
    }

    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        status,
        sections,
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save report.");
    }
  }

  return (
    <section className="rounded-xl border border-[#344966] bg-surface p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Edit report</h2>
          <p className="mt-1 text-xs text-subtle">
            Changes are saved to Code2Report when you save this report.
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
            onClick={save}
            type="button"
          >
            Save Changes
          </button>
        </div>
      </div>
      {error && (
        <p className="mb-3 text-xs text-rose-300" role="alert">
          {error}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-xs font-medium text-muted">
          Report title
          <input
            className={inputClass}
            onChange={(event) => setTitle(event.target.value)}
            value={title}
          />
        </label>
        <label className="text-xs font-medium text-muted">
          Status
          <select
            className={inputClass}
            onChange={(event) => setStatus(event.target.value as ReportStatus)}
            value={status}
          >
            <option value="draft">Draft</option>
            <option value="generated">Generated</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </label>
        <label className="text-xs font-medium text-muted md:col-span-2">
          Description
          <textarea
            className={`${inputClass} min-h-20 resize-y`}
            onChange={(event) => setDescription(event.target.value)}
            value={description}
          />
        </label>
        {sections.map((section, index) => (
          <label
            className="text-xs font-medium text-muted md:col-span-2"
            key={section.id}
          >
            {section.title}
            <textarea
              className={`${inputClass} min-h-36 resize-y font-mono text-xs leading-5`}
              onChange={(event) =>
                setSections((current) =>
                  current.map((item, itemIndex) =>
                    itemIndex === index
                      ? { ...item, content: event.target.value }
                      : item,
                  ),
                )
              }
              value={section.content}
            />
          </label>
        ))}
      </div>
    </section>
  );
}
