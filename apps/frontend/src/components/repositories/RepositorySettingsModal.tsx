import { useEffect, useState } from "react";
import { Settings2, X } from "lucide-react";
import type { Repository, RepositorySettings } from "../../types/repository";

interface RepositorySettingsModalProps {
  repository: Repository;
  onClose: () => void;
  onSave: (settings: RepositorySettings) => void;
}

export default function RepositorySettingsModal({
  repository,
  onClose,
  onSave,
}: RepositorySettingsModalProps) {
  const [settings, setSettings] = useState(repository.settings);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        aria-labelledby="repository-settings-title"
        aria-modal="true"
        className="w-full max-w-lg rounded-2xl border border-border bg-surface shadow-2xl shadow-black/40"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <span className="mb-2 flex size-9 items-center justify-center rounded-lg border border-border bg-surface-raised text-accent">
              <Settings2 aria-hidden="true" size={17} />
            </span>
            <h2
              className="text-base font-semibold text-foreground"
              id="repository-settings-title"
            >
              Repository settings
            </h2>
            <p className="mt-1 text-xs text-muted">
              {repository.owner}/{repository.name}
            </p>
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-md p-1.5 text-muted hover:bg-surface-raised hover:text-foreground"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <div className="space-y-3 px-5 py-5">
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-background p-3.5">
            <input
              checked={settings.analysisOnPush}
              className="mt-0.5 accent-[#8cbfff]"
              onChange={(event) =>
                setSettings((current) => ({
                  ...current,
                  analysisOnPush: event.target.checked,
                }))
              }
              type="checkbox"
            />
            <span>
              <span className="block text-xs font-medium text-foreground">
                Analyze new commits
              </span>
              <span className="mt-1 block text-[11px] leading-5 text-muted">
                Enable automatic analysis when a commit is pushed.
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-background p-3.5">
            <input
              checked={settings.notifyOnAnalysisCompletion}
              className="mt-0.5 accent-[#8cbfff]"
              onChange={(event) =>
                setSettings((current) => ({
                  ...current,
                  notifyOnAnalysisCompletion: event.target.checked,
                }))
              }
              type="checkbox"
            />
            <span>
              <span className="block text-xs font-medium text-foreground">
                Notify when analysis completes
              </span>
              <span className="mt-1 block text-[11px] leading-5 text-muted">
                Show a notification preference for completed analysis runs.
              </span>
            </span>
          </label>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-border px-5 py-4 sm:flex-row sm:justify-end">
          <button
            className="inline-flex min-h-9 items-center justify-center rounded-lg border border-border px-4 py-2 text-xs font-medium text-muted hover:bg-surface-raised hover:text-foreground"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="inline-flex min-h-9 items-center justify-center rounded-lg border border-accent bg-accent px-4 py-2 text-xs font-semibold text-[#091424] hover:bg-[#a8d0ff]"
            onClick={() => onSave(settings)}
            type="button"
          >
            Save settings
          </button>
        </div>
      </section>
    </div>
  );
}
