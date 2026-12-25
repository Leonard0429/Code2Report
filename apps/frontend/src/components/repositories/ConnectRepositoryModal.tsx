import { useEffect, useState } from "react";
import { ExternalLink, GitBranch, X } from "lucide-react";
import type {
  NewRepositoryInput,
  Repository,
  RepositoryVisibility,
} from "../../types/repository";

interface ConnectRepositoryModalProps {
  repositories: Repository[];
  onClose: () => void;
  onConnect: (input: NewRepositoryInput) => void;
}

interface RepositoryForm {
  url: string;
  defaultBranch: string;
  description: string;
  visibility: RepositoryVisibility | "";
}

type FormField = keyof RepositoryForm;
type FormErrors = Partial<Record<FormField, string>>;

const initialForm: RepositoryForm = {
  url: "",
  defaultBranch: "main",
  description: "",
  visibility: "",
};

function parseGitHubRepositoryUrl(value: string) {
  let url: URL;

  try {
    url = new URL(value);
  } catch {
    return null;
  }

  const segments = url.pathname.split("/").filter(Boolean);

  if (
    url.protocol !== "https:" ||
    url.hostname.toLowerCase() !== "github.com" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    segments.length !== 2
  ) {
    return null;
  }

  const [owner, rawName] = segments;
  const name = rawName.replace(/\.git$/i, "");

  if (!owner || !name || name === ".") {
    return null;
  }

  return {
    owner,
    name,
    url: `https://github.com/${owner}/${name}`,
  };
}

export default function ConnectRepositoryModal({
  repositories,
  onClose,
  onConnect,
}: ConnectRepositoryModalProps) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function updateField<Field extends FormField>(
    field: Field,
    value: RepositoryForm[Field],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    const parsedRepository = parseGitHubRepositoryUrl(form.url.trim());

    if (!parsedRepository) {
      nextErrors.url =
        "Enter a valid HTTPS GitHub URL, such as https://github.com/owner/repository.";
    }

    if (!form.defaultBranch.trim()) {
      nextErrors.defaultBranch = "Enter the repository's default branch.";
    }

    if (!form.visibility) {
      nextErrors.visibility = "Select the repository visibility.";
    }

    if (parsedRepository) {
      const alreadyConnected = repositories.some(
        (repository) =>
          repository.owner.toLowerCase() ===
            parsedRepository.owner.toLowerCase() &&
          repository.name.toLowerCase() === parsedRepository.name.toLowerCase(),
      );

      if (alreadyConnected) {
        nextErrors.url = "This repository is already in your workspace.";
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (!parsedRepository || !form.visibility) {
      return;
    }

    onConnect({
      ...parsedRepository,
      defaultBranch: form.defaultBranch.trim(),
      description: form.description.trim(),
      visibility: form.visibility,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        aria-labelledby="connect-repository-title"
        aria-modal="true"
        className="my-auto w-full max-w-xl rounded-2xl border border-border bg-surface shadow-2xl shadow-black/40"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div>
            <div className="mb-2 flex size-9 items-center justify-center rounded-lg border border-border bg-surface-raised text-accent">
              <GitBranch aria-hidden="true" size={17} />
            </div>
            <h2
              className="text-base font-semibold text-foreground"
              id="connect-repository-title"
            >
              Connect a repository
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              Add a repository to this local demo workspace.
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

        <form className="space-y-4 px-5 py-5 sm:px-6" noValidate onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-foreground">
              GitHub Repository URL <span className="text-rose-300">*</span>
            </span>
            <span className="relative block">
              <ExternalLink
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
                size={14}
              />
              <input
                aria-describedby={errors.url ? "repository-url-error" : undefined}
                aria-invalid={Boolean(errors.url)}
                autoFocus
                className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-xs text-foreground outline-none placeholder:text-subtle focus:border-[#5275a2] aria-invalid:border-rose-500"
                onChange={(event) => updateField("url", event.target.value)}
                placeholder="https://github.com/owner/repository"
                type="url"
                value={form.url}
              />
            </span>
            {errors.url && (
              <span
                className="mt-1 block text-xs text-rose-300"
                id="repository-url-error"
                role="alert"
              >
                {errors.url}
              </span>
            )}
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-foreground">
                Default branch <span className="text-rose-300">*</span>
              </span>
              <input
                aria-describedby={
                  errors.defaultBranch ? "default-branch-error" : undefined
                }
                aria-invalid={Boolean(errors.defaultBranch)}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground outline-none placeholder:text-subtle focus:border-[#5275a2] aria-invalid:border-rose-500"
                onChange={(event) =>
                  updateField("defaultBranch", event.target.value)
                }
                placeholder="main"
                value={form.defaultBranch}
              />
              {errors.defaultBranch && (
                <span
                  className="mt-1 block text-xs text-rose-300"
                  id="default-branch-error"
                  role="alert"
                >
                  {errors.defaultBranch}
                </span>
              )}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-foreground">
                Visibility <span className="text-rose-300">*</span>
              </span>
              <select
                aria-describedby={
                  errors.visibility ? "visibility-error" : undefined
                }
                aria-invalid={Boolean(errors.visibility)}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-muted outline-none focus:border-[#5275a2] aria-invalid:border-rose-500"
                onChange={(event) => {
                  const value = event.target.value;

                  if (value === "public" || value === "private") {
                    updateField("visibility", value);
                  } else {
                    updateField("visibility", "");
                  }
                }}
                value={form.visibility}
              >
                <option value="">Select visibility</option>
                <option value="private">Private</option>
                <option value="public">Public</option>
              </select>
              {errors.visibility && (
                <span
                  className="mt-1 block text-xs text-rose-300"
                  id="visibility-error"
                  role="alert"
                >
                  {errors.visibility}
                </span>
              )}
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-foreground">
              Repository description <span className="text-subtle">(optional)</span>
            </span>
            <textarea
              className="min-h-20 w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 text-xs leading-5 text-foreground outline-none placeholder:text-subtle focus:border-[#5275a2]"
              onChange={(event) => updateField("description", event.target.value)}
              placeholder="What does this repository contain?"
              value={form.description}
            />
          </label>

          <p className="rounded-lg border border-[#344966] bg-[#101c2e] px-3 py-2.5 text-[11px] leading-5 text-muted">
            Mock connection only. No GitHub OAuth or API request is made; this
            repository remains available in this app session.
          </p>

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <button
              className="inline-flex min-h-9 items-center justify-center rounded-lg border border-border px-4 py-2 text-xs font-medium text-muted hover:bg-surface-raised hover:text-foreground"
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="inline-flex min-h-9 items-center justify-center rounded-lg border border-accent bg-accent px-4 py-2 text-xs font-semibold text-[#091424] hover:bg-[#a8d0ff]"
              type="submit"
            >
              Connect Repository
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
