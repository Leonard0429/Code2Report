import { Archive, BookOpenText, CircleAlert, CircleCheck } from "lucide-react";
import type { TechnicalDocument } from "../../types/documentation";

export default function DocumentationStats({
  documents,
}: {
  documents: TechnicalDocument[];
}) {
  const stats = [
    {
      label: "Total Documents",
      value: documents.length,
      icon: BookOpenText,
      tone: "text-accent",
    },
    {
      label: "Up to Date",
      value: documents.filter((document) => document.status === "up_to_date")
        .length,
      icon: CircleCheck,
      tone: "text-emerald-300",
    },
    {
      label: "Outdated",
      value: documents.filter((document) => document.status === "outdated")
        .length,
      icon: CircleAlert,
      tone: "text-amber-300",
    },
    {
      label: "Draft",
      value: documents.filter((document) => document.status === "draft").length,
      icon: Archive,
      tone: "text-sky-300",
    },
  ];

  return (
    <section
      aria-label="Documentation statistics"
      className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4"
    >
      {stats.map(({ label, value, icon: Icon, tone }) => (
        <article
          className="rounded-xl border border-border bg-surface p-4 sm:p-5"
          key={label}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-muted">{label}</p>
            <Icon aria-hidden="true" className={tone} size={17} />
          </div>
          <p className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          <p className="mt-1 text-[11px] text-subtle">demo records</p>
        </article>
      ))}
    </section>
  );
}
