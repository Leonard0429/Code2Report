import type { AnalysisRecord } from "../types/analysis";
import type { TechnicalDocument } from "../types/documentation";
import type { DashboardActivity } from "../types/dashboard";
import type { TechnicalReport } from "../types/report";
import type { Repository } from "../types/repository";

interface ActivitySources {
  repositories: Repository[] | null;
  analyses: AnalysisRecord[] | null;
  reports: TechnicalReport[] | null;
  documents: TechnicalDocument[] | null;
}

export function getDashboardActivity(sources: ActivitySources): DashboardActivity[] {
  const activity: DashboardActivity[] = [];

  for (const repository of sources.repositories ?? []) {
    if (!repository.createdAt) continue;
    activity.push({
      id: `repository:${repository.id}`,
      kind: "repository",
      title: "Repository created",
      description: `${repository.owner}/${repository.name}`,
      timestamp: repository.createdAt,
      href: `/repositories/${encodeURIComponent(repository.id)}`,
    });
  }

  for (const analysis of sources.analyses ?? []) {
    activity.push({
      id: `analysis:${analysis.id}`,
      kind: "analysis",
      title: analysis.analysis_status === "completed"
        ? "Commit analysis completed"
        : `Commit analysis ${analysis.analysis_status.replaceAll("_", " ")}`,
      description: `${analysis.repository} · ${analysis.commit_id.slice(0, 7)} — ${analysis.commit_message}`,
      timestamp: analysis.generated_at,
      href: `/code-analysis/${encodeURIComponent(analysis.id)}`,
      status: analysis.analysis_status,
    });
  }

  for (const report of sources.reports ?? []) {
    const timestamp = report.metadata.generatedAt || report.metadata.createdAt;
    activity.push({
      id: `report:${report.id}`,
      kind: "report",
      title: "Technical report generated",
      description: report.title,
      timestamp,
      href: `/reports/${encodeURIComponent(report.id)}`,
      status: report.status,
    });
  }

  for (const document of sources.documents ?? []) {
    activity.push({
      id: `document:${document.id}`,
      kind: "document",
      title: "Documentation updated",
      description: document.title,
      timestamp: document.updatedAt,
      href: `/documentation/${encodeURIComponent(document.id)}`,
    });
  }

  return activity
    .filter((item) => Number.isFinite(Date.parse(item.timestamp)))
    .sort((left, right) => Date.parse(right.timestamp) - Date.parse(left.timestamp))
    .slice(0, 5);
}

export function getRecentAnalyses(records: AnalysisRecord[], limit = 5): AnalysisRecord[] {
  return [...records]
    .filter((record) => Number.isFinite(Date.parse(record.generated_at)))
    .sort((left, right) => Date.parse(right.generated_at) - Date.parse(left.generated_at))
    .slice(0, limit);
}

export function getRecentReports(records: TechnicalReport[], limit = 3): TechnicalReport[] {
  return [...records]
    .filter((record) => Number.isFinite(Date.parse(record.metadata.updatedAt)))
    .sort((left, right) => Date.parse(right.metadata.updatedAt) - Date.parse(left.metadata.updatedAt))
    .slice(0, limit);
}
