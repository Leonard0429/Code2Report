import type { ReportType } from "../types/report";

const reportTypeLabels: Record<ReportType, string> = {
  code_change: "Code Change Report",
  architecture_impact: "Architecture Impact Report",
  api_database_impact: "API & Database Impact Report",
  comprehensive: "Comprehensive Technical Report",
};

export function reportTypeLabel(type: ReportType) {
  return reportTypeLabels[type];
}
