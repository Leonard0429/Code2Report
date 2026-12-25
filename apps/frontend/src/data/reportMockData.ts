import { demoAnalysisRecords } from "./analysisMockData";
import type { AnalysisFinding, AnalysisRecord } from "../types/analysis";
import type {
  NewReportInput,
  ReportSection,
  ReportType,
  TechnicalReport,
} from "../types/report";
import { formatUnknown } from "../utils/formatUnknown";

const typeSections: Record<ReportType, string[]> = {
  code_change: [
    "executive-summary",
    "commit-information",
    "code-changes",
    "specialist-findings",
    "risk-assessment",
    "limitations",
  ],
  architecture_impact: [
    "executive-summary",
    "commit-information",
    "code-changes",
    "dependency-impact",
    "architecture-impact",
    "specialist-findings",
    "risk-assessment",
    "limitations",
  ],
  api_database_impact: [
    "executive-summary",
    "commit-information",
    "api-impact",
    "database-impact",
    "specialist-findings",
    "risk-assessment",
    "limitations",
  ],
  comprehensive: [
    "executive-summary",
    "commit-information",
    "code-changes",
    "dependency-impact",
    "architecture-impact",
    "api-impact",
    "database-impact",
    "specialist-findings",
    "risk-assessment",
    "limitations",
  ],
};

const sectionTitles: Record<string, string> = {
  "executive-summary": "Executive Summary",
  "commit-information": "Commit Information",
  "code-changes": "Code Changes",
  "dependency-impact": "Dependency Impact",
  "architecture-impact": "Architecture Impact",
  "api-impact": "API Impact",
  "database-impact": "Database Impact",
  "specialist-findings": "Specialist Agent Findings",
  "risk-assessment": "Risk and Severity Assessment",
  limitations: "Analysis Limitations",
};

const severityOrder = ["Critical", "High", "Medium", "Low"] as const;

function agentStatusDescription(record: AnalysisRecord, agentId: string) {
  const result = record.agents[agentId];

  if (!result) {
    return "No specialist result was included in the B01 output.";
  }

  if (result.status === "not_implemented") {
    return `Specialist status: ${result.status}. This agent was not available for the run.`;
  }

  if (result.status === "failed") {
    return `Specialist status: ${result.status}. ${
      result.error === null || result.error === undefined
        ? ""
        : formatUnknown(result.error)
    }`;
  }

  if (result.status === "unknown") {
    return "Specialist status was not specified in the B01 output.";
  }

  return "";
}

function findingDescription(finding: AnalysisFinding) {
  const evidence =
    finding.evidence.length > 0
      ? `\nEvidence:\n${finding.evidence
          .map((item) => `- ${formatUnknown(item)}`)
          .join("\n")}`
      : "";

  return [
    `- **${finding.file || "File not specified"}** — ${finding.change_type || "Change type not specified"}`,
    `  ${finding.description}`,
    `  Code impact: ${finding.impact.code}`,
    evidence,
  ]
    .filter(Boolean)
    .join("\n");
}

function findingsForImpact(
  record: AnalysisRecord,
  impact: "architecture" | "api" | "database",
  agentImpactKey: "architecture_impact" | "api_impact" | "database_impact",
) {
  const lines = record.findings
    .filter((finding) => finding.impact[impact])
    .map(
      (finding) =>
        `- **${finding.file || "File not specified"}** — ${finding.impact[impact]}`,
    );
  const specialist = record.agents.agent_2_2;
  const specialistLines =
    specialist?.status === "success" || specialist?.status === "completed"
      ? (specialist.findings ?? [])
          .filter((finding) => Boolean(finding[agentImpactKey]))
          .map(
            (finding) =>
              `- ${finding.file ?? "File not specified"} — ${formatUnknown(finding[agentImpactKey])}`,
          )
      : [];
  const unavailable = agentStatusDescription(record, "agent_2_2");

  if (lines.length > 0 || specialistLines.length > 0) {
    return [...lines, ...specialistLines].join("\n");
  }

  return unavailable || "No findings for this impact category were returned.";
}

function dependencyImpact(record: AnalysisRecord) {
  const specialist = record.agents.agent_2_2;

  if (specialist?.status !== "success" && specialist?.status !== "completed") {
    return agentStatusDescription(record, "agent_2_2");
  }

  const entries = (specialist.findings ?? [])
    .filter((finding) => Boolean(finding.dependency_impact))
    .map(
      (finding) =>
        `- ${finding.file ?? "File not specified"} — ${formatUnknown(finding.dependency_impact)}`,
    );

  return entries.length > 0
    ? entries.join("\n")
    : "B03 returned no dependency-specific findings.";
}

function specialistFindings(record: AnalysisRecord) {
  return (["agent_2_1", "agent_2_2"] as const)
    .map((agentId) => {
      const result = record.agents[agentId];
      const title =
        agentId === "agent_2_1"
          ? "B02 — Code Understanding"
          : "B03 — Dependency, Architecture & API Analysis";

      if (!result) {
        return `### ${title}\n${agentStatusDescription(record, agentId)}`;
      }

      return [
        `### ${title}`,
        `Status: ${result.status}`,
        result.summary ? `Summary: ${result.summary}` : "",
        result.findings?.length
          ? `Findings:\n${result.findings.map((item) => `- ${formatUnknown(item)}`).join("\n")}`
          : "",
        result.code_findings?.length
          ? `Code findings:\n${result.code_findings.map((item) => `- ${formatUnknown(item)}`).join("\n")}`
          : "",
        result.evidence?.length
          ? `Evidence:\n${result.evidence.map((item) => `- ${formatUnknown(item)}`).join("\n")}`
          : "",
        agentStatusDescription(record, agentId),
      ]
        .filter(Boolean)
        .join("\n\n");
    })
    .join("\n\n");
}

function limitations(record: AnalysisRecord) {
  const values: string[] = [
    ...record.limitations.map((item) => formatUnknown(item)),
    ...record.raw_result.metadata.limitations.map((item) => formatUnknown(item)),
  ];

  for (const agentId of ["agent_2_1", "agent_2_2"]) {
    const result = record.agents[agentId];
    if (result?.limitations) {
      values.push(...result.limitations.map((item) => formatUnknown(item)));
    }

    const statusLimitation = agentStatusDescription(record, agentId);
    if (statusLimitation) {
      values.push(statusLimitation);
    }
  }

  const distinct = [...new Set(values.filter(Boolean))];
  return distinct.length > 0
    ? distinct.map((value) => `- ${value}`).join("\n")
    : "No limitations were reported in the B01 output.";
}

function contentForSection(
  sectionId: string,
  record: AnalysisRecord,
  repositoryName: string,
): string {
  switch (sectionId) {
    case "executive-summary":
      return record.summary || "B01 did not provide a consolidated summary.";
    case "commit-information":
      return [
        `- Repository: ${record.repository}`,
        `- Commit: ${record.commit_id}`,
        `- Message: ${record.commit_message}`,
        `- Author: ${record.commit_information.author ?? "Not provided"}`,
        `- Commit timestamp: ${record.commit_information.timestamp ?? "Not provided"}`,
        `- Repository name: ${repositoryName}`,
      ].join("\n");
    case "code-changes": {
      const b02 = record.agents.agent_2_1;
      const entries = record.findings.map(findingDescription);
      const structures = [
        ...(b02?.changed_files ?? []).map(
          (item) => `- Changed file: ${formatUnknown(item)}`,
        ),
        ...(b02?.affected_functions ?? []).map(
          (item) => `- Affected function: ${formatUnknown(item)}`,
        ),
        ...(b02?.affected_classes ?? []).map(
          (item) => `- Affected class: ${formatUnknown(item)}`,
        ),
      ];

      if (
        b02?.status !== "success" &&
        b02?.status !== "completed" &&
        entries.length === 0
      ) {
        return agentStatusDescription(record, "agent_2_1");
      }

      return [...structures, ...entries].join("\n") ||
        "B01 returned no consolidated code findings.";
    }
    case "dependency-impact":
      return dependencyImpact(record);
    case "architecture-impact":
      return findingsForImpact(record, "architecture", "architecture_impact");
    case "api-impact":
      return findingsForImpact(record, "api", "api_impact");
    case "database-impact":
      return findingsForImpact(record, "database", "database_impact");
    case "specialist-findings":
      return specialistFindings(record);
    case "risk-assessment": {
      if (record.findings.length === 0) {
        return "B01 returned no consolidated findings; a finding severity assessment is not available.";
      }

      return record.findings
        .slice()
        .sort(
          (left, right) =>
            severityOrder.indexOf(left.severity as (typeof severityOrder)[number]) -
            severityOrder.indexOf(right.severity as (typeof severityOrder)[number]),
        )
        .map(
          (finding) =>
            `- ${finding.severity} · ${finding.confidence} confidence · ${finding.file}: ${finding.description}`,
        )
        .join("\n");
    }
    case "limitations":
      return limitations(record);
    default:
      return "";
  }
}

export function buildReportSections(
  record: AnalysisRecord,
  repositoryName: string,
  type: ReportType,
): ReportSection[] {
  return typeSections[type].map((id) => ({
    id,
    title: sectionTitles[id],
    content: contentForSection(id, record, repositoryName),
  }));
}

export function buildReportFromAnalysis(
  input: NewReportInput,
  record: AnalysisRecord,
  repositoryName: string,
): TechnicalReport {
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    description: input.description.trim(),
    repositoryId: input.repositoryId,
    repositoryName,
    analysisId: record.id,
    commitId: record.commit_id,
    type: input.type,
    status: "generated",
    metadata: {
      createdAt: now,
      updatedAt: now,
      generatedAt: now,
      demoGenerated: true,
    },
    sections: buildReportSections(record, repositoryName, input.type),
  };
}

function makeDemoReport(
  id: string,
  title: string,
  description: string,
  analysisId: string,
  type: ReportType,
  status: TechnicalReport["status"],
): TechnicalReport {
  const record = demoAnalysisRecords.find((analysis) => analysis.id === analysisId);
  if (!record) {
    throw new Error(`Demo analysis record "${analysisId}" was not found.`);
  }

  const createdAt = record.generated_at;
  const updatedAt =
    status === "draft"
      ? new Date(Date.parse(createdAt) + 60 * 60 * 1000).toISOString()
      : createdAt;
  const repositoryName = record.repository.split("/").at(-1) ?? record.repository;

  return {
    id,
    title,
    description,
    repositoryId: record.repository_id,
    repositoryName,
    analysisId: record.id,
    commitId: record.commit_id,
    type,
    status,
    metadata: {
      createdAt,
      updatedAt,
      generatedAt: createdAt,
      demoGenerated: true,
    },
    sections: buildReportSections(record, repositoryName, type),
  };
}

export const demoReportRecords: TechnicalReport[] = [
  makeDemoReport(
    "report-payments-impact",
    "Payment callback impact summary",
    "Review the callback validation change and its consolidated impacts.",
    "analysis-payments-7d3a9c1",
    "comprehensive",
    "generated",
  ),
  makeDemoReport(
    "report-commerce-api",
    "Checkout API reference",
    "API and database impact report for the saved address checkout change.",
    "analysis-commerce-a91f4e2",
    "api_database_impact",
    "draft",
  ),
  makeDemoReport(
    "report-platform-architecture",
    "Worker scaling architecture",
    "Architecture-focused report for the worker autoscaling commit.",
    "analysis-infra-c04bb87",
    "architecture_impact",
    "published",
  ),
];

export function getReportAnalysis(
  report: TechnicalReport,
): AnalysisRecord | undefined {
  return demoAnalysisRecords.find((record) => record.id === report.analysisId);
}
