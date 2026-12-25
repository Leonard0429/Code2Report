import type { TechnicalReport } from "../types/report";

export function downloadReportMarkdown(report: TechnicalReport) {
  const content = [
    `# ${report.title}`,
    "",
    report.description,
    "",
    `- Repository: ${report.repositoryName}`,
    `- Repository ID: ${report.repositoryId}`,
    `- Commit: \`${report.commitId}\``,
    `- Analysis ID: ${report.analysisId}`,
    `- Report type: ${report.type}`,
    `- Status: ${report.status}`,
    `- Created: ${report.metadata.createdAt}`,
    `- Updated: ${report.metadata.updatedAt}`,
    `- Generated: ${report.metadata.generatedAt}`,
    `- Demo generated: ${report.metadata.demoGenerated ? "Yes" : "No"}`,
    "",
    ...report.sections.flatMap((section) => [
      `## ${section.title}`,
      "",
      section.content,
      "",
    ]),
  ].join("\n");
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const filename = report.title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  anchor.href = url;
  anchor.download = `${filename || "technical-report"}.md`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
