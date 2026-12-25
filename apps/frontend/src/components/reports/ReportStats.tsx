import { Archive, FileCheck2, FileText, PencilLine } from "lucide-react";
import type { TechnicalReport } from "../../types/report";

interface ReportStatsProps {
  reports: TechnicalReport[];
}

export default function ReportStats({ reports }: ReportStatsProps) {
  const recentThreshold = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const stats = [
    {
      label: "Total Reports",
      value: reports.length,
      icon: FileText,
      color: "text-accent",
    },
    {
      label: "Published",
      value: reports.filter((report) => report.status === "published").length,
      icon: FileCheck2,
      color: "text-emerald-300",
    },
    {
      label: "Drafts",
      value: reports.filter((report) => report.status === "draft").length,
      icon: PencilLine,
      color: "text-amber-300",
    },
    {
      label: "Recently Updated",
      value: reports.filter(
        (report) => Date.parse(report.metadata.updatedAt) >= recentThreshold,
      ).length,
      icon: Archive,
      color: "text-sky-300",
    },
  ];

  return (
    <section
      aria-label="Report statistics"
      className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4"
    >
      {stats.map(({ label, value, icon: Icon, color }) => (
        <article
          className="rounded-xl border border-border bg-surface p-4 sm:p-5"
          key={label}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-muted">{label}</p>
            <Icon aria-hidden="true" className={color} size={17} />
          </div>
          <p className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          <p className="mt-1 text-[11px] text-subtle">
            {label === "Recently Updated" ? "in the last 7 days" : "demo records"}
          </p>
        </article>
      ))}
    </section>
  );
}
