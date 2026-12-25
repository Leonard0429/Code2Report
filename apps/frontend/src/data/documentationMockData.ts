import { demoAnalysisRecords } from "./analysisMockData";
import { demoReportRecords } from "./reportMockData";
import type {
  DocumentationCategory,
  DocumentationStatus,
  TechnicalDocument,
} from "../types/documentation";

const paymentAnalysis = demoAnalysisRecords.find(
  (record) => record.id === "analysis-payments-7d3a9c1",
);
const commerceAnalysis = demoAnalysisRecords.find(
  (record) => record.id === "analysis-commerce-a91f4e2",
);
const paymentReport = demoReportRecords.find(
  (report) => report.id === "report-payments-impact",
);
const commerceReport = demoReportRecords.find(
  (report) => report.id === "report-commerce-api",
);
const architectureReport = demoReportRecords.find(
  (report) => report.id === "report-platform-architecture",
);

if (
  !paymentAnalysis ||
  !commerceAnalysis ||
  !paymentReport ||
  !commerceReport ||
  !architectureReport
) {
  throw new Error("Documentation demo records require the associated analysis and reports.");
}

const day = 24 * 60 * 60 * 1000;
const dated = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * day).toISOString();

function documentRecord(input: {
  id: string;
  title: string;
  repositoryId: string;
  category: DocumentationCategory;
  status: DocumentationStatus;
  content: string;
  updatedDaysAgo: number;
  commitSha: string | null;
  analysisId: string | null;
  reportId: string | null;
  previousContent?: string;
}): TechnicalDocument {
  const updatedAt = dated(input.updatedDaysAgo);
  const createdAt = dated(input.updatedDaysAgo + 20);
  const versions = input.previousContent
    ? [
        {
          id: `${input.id}-version-1`,
          documentId: input.id,
          versionNumber: 1,
          content: input.previousContent,
          changeSummary: "Initial demo document content",
          commitSha: null,
          createdAt,
        },
        {
          id: `${input.id}-version-2`,
          documentId: input.id,
          versionNumber: 2,
          content: input.content,
          changeSummary: "Demo content linked to a source analysis",
          commitSha: input.commitSha,
          createdAt: updatedAt,
        },
      ]
    : [
        {
          id: `${input.id}-version-1`,
          documentId: input.id,
          versionNumber: 1,
          content: input.content,
          changeSummary: "Initial demo document content",
          commitSha: input.commitSha,
          createdAt: updatedAt,
        },
      ];

  return {
    id: input.id,
    title: input.title,
    repositoryId: input.repositoryId,
    category: input.category,
    status: input.status,
    content: input.content,
    createdAt,
    updatedAt,
    latestCommitSha: input.commitSha,
    relatedAnalysisId: input.analysisId,
    relatedReportId: input.reportId,
    versions,
    demoRecord: true,
  };
}

export const demoDocuments: TechnicalDocument[] = [
  documentRecord({
    id: "doc-payments-readme",
    title: "Payment Service README",
    repositoryId: "payments-api",
    category: "readme",
    status: "outdated",
    content: `# Payment Service\n\nWebhook callbacks validate provider references before processing. The callback response exposes the normalized transaction state.\n\n## Related change\n\nThe latest linked code analysis changed callback validation and response mapping. Review this README against the current source before marking it up to date.`,
    previousContent: `# Payment Service\n\nWebhook callbacks process provider events and return the transaction state.`,
    updatedDaysAgo: 12,
    commitSha: paymentAnalysis.commit_id,
    analysisId: paymentAnalysis.id,
    reportId: paymentReport.id,
  }),
  documentRecord({
    id: "doc-commerce-api",
    title: "Checkout API Notes",
    repositoryId: "commerce-web",
    category: "api",
    status: "draft",
    content: `# Checkout API Notes\n\n> Demo documentation draft. B03 was unavailable for the linked analysis, so API and data-contract details have not been independently verified.\n\n## Saved addresses\n\nThe code-understanding result identifies a saved-address selection path in checkout. Confirm the service contract against source before publishing this note.`,
    updatedDaysAgo: 3,
    commitSha: commerceAnalysis.commit_id,
    analysisId: commerceAnalysis.id,
    reportId: commerceReport.id,
  }),
  documentRecord({
    id: "doc-platform-architecture",
    title: "Worker Scaling Architecture",
    repositoryId: "platform-infra",
    category: "architecture",
    status: "up_to_date",
    content: `# Worker Scaling Architecture\n\nThis demo document is associated with the available worker autoscaling analysis and its architecture report. The linked report contains the source findings for this documentation record.\n\n## Review note\n\nThis status is demo data, not a live synchronization assertion.`,
    updatedDaysAgo: 1,
    commitSha: architectureReport.commitId,
    analysisId: architectureReport.analysisId,
    reportId: architectureReport.id,
  }),
  documentRecord({
    id: "doc-platform-setup",
    title: "Local Development Setup",
    repositoryId: "platform-infra",
    category: "setup",
    status: "archived",
    content: `# Local Development Setup\n\nArchived demo guide. Its setup instructions are retained as an example and have no source analysis association.`,
    updatedDaysAgo: 30,
    commitSha: null,
    analysisId: null,
    reportId: null,
  }),
];

export const documentationCategoryLabels: Record<
  DocumentationCategory,
  string
> = {
  readme: "README",
  api: "API Documentation",
  architecture: "Architecture Documentation",
  database: "Database Documentation",
  setup: "Setup and Installation Guide",
  technical: "Technical Documentation",
};

export const documentationStatusLabels: Record<
  DocumentationStatus,
  string
> = {
  up_to_date: "Up to Date",
  outdated: "Outdated",
  draft: "Draft",
  archived: "Archived",
};
