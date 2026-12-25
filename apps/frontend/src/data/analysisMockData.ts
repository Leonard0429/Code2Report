import type {
  AnalysisAgents,
  AnalysisFinding,
  AnalysisRecord,
  B01AnalysisResult,
} from "../types/analysis";
import type { AnalysisStatus } from "../types/analysis";

const hoursAgo = (hours: number) =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

const daysAgo = (days: number) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

function makeRecord(
  input: {
    id: string;
    repositoryId: string;
    repository: string;
    commitId: string;
    commitMessage: string;
    author: string;
    timestamp: string;
    analyzedAt: string;
    status: AnalysisStatus;
    summary: string;
    agents: AnalysisAgents;
    findings: AnalysisFinding[];
    limitations: unknown[];
    metadataLimitations: unknown[];
  },
): AnalysisRecord {
  const rawResult: B01AnalysisResult = {
    agent: "Agent 2 - Code Analysis",
    event: "code_analysis_completed",
    repository: input.repository,
    commit_id: input.commitId,
    commit_message: input.commitMessage,
    analysis_status: input.status,
    summary: input.summary,
    agents: input.agents,
    findings: input.findings,
    limitations: input.limitations,
    metadata: {
      analysis_complete: input.status === "completed",
      limitations: input.metadataLimitations,
    },
  };

  return {
    id: input.id,
    project: "Code2Report",
    agent_id: "AGENT_2",
    agent_name: "Code Analysis",
    analysis_status: input.status,
    repository: input.repository,
    commit_id: input.commitId,
    commit_message: input.commitMessage,
    summary: input.summary,
    agents: rawResult.agents,
    findings: rawResult.findings,
    limitations: rawResult.limitations,
    generated_at: input.analyzedAt,
    raw_result: rawResult,
    repository_id: input.repositoryId,
    commit_information: {
      author: input.author,
      timestamp: input.timestamp,
      github_url: `https://github.com/${input.repository}/commit/${input.commitId}`,
    },
  };
}

const paymentsFindings: AnalysisFinding[] = [
  {
    file: "src/webhooks/payment-callback.ts",
    change_type: "Behavior change",
    description:
      "Callback responses now expose the normalized transaction state used by downstream consumers.",
    impact: {
      code: "Consumers receive a consistent transaction state after callback validation.",
      architecture: "No wider architectural change was identified.",
      api: "The callback response shape includes the normalized transaction state.",
      database: "No database impact was identified.",
    },
    severity: "High",
    confidence: 0.94,
    evidence: [
      {
        file: "src/webhooks/payment-callback.ts",
        reference: "normalizeTransactionState",
        snippet: "return { ...callback, state: normalizeTransactionState(state) }",
      },
    ],
  },
  {
    file: "src/webhooks/payment-callback.ts",
    change_type: "Validation change",
    description:
      "Additional callback validation branches reject malformed provider references.",
    impact: {
      code: "Malformed references are rejected before callback processing.",
      architecture: "Validation remains within the existing webhook handler.",
      api: "Invalid callback payloads may receive a validation error.",
      database: "No database impact was identified.",
    },
    severity: "Medium",
    confidence: 0.86,
    evidence: [
      {
        file: "src/webhooks/payment-callback.ts",
        reference: "validateProviderReference",
      },
    ],
  },
  {
    file: "src/webhooks/payment-callback.test.ts",
    change_type: "Test coverage",
    description:
      "Tests cover normalized states for successful and declined callback events.",
    impact: {
      code: "Adds focused coverage for callback state mapping.",
      architecture: "No architectural impact was identified.",
      api: "Tests assert the callback response state.",
      database: "No database impact was identified.",
    },
    severity: "Low",
    confidence: 0.9,
    evidence: [
      {
        file: "src/webhooks/payment-callback.test.ts",
        reference: "normalizes callback transaction states",
      },
    ],
  },
];

export const demoAnalysisRecords: AnalysisRecord[] = [
  makeRecord({
    id: "analysis-payments-7d3a9c1",
    repositoryId: "payments-api",
    repository: "code2report-demo/payments-api",
    commitId: "7d3a9c1e8124c630b355e897b6f0815",
    commitMessage: "Refactor payment callback validation",
    author: "Maya Chen",
    timestamp: hoursAgo(3),
    analyzedAt: hoursAgo(2),
    status: "completed",
    summary:
      "Both specialist agents completed. Callback validation now normalizes transaction states, and the response contract includes the normalized state. Three findings were consolidated.",
    agents: {
      agent_2_1: {
        status: "success",
        summary:
          "Reviewed the callback handler and related tests. Validation and response mapping changed in the webhook flow.",
        changed_files: [
          "src/webhooks/payment-callback.ts",
          "src/webhooks/payment-callback.test.ts",
        ],
        affected_functions: ["normalizeTransactionState", "handleCallback"],
        affected_classes: [],
        findings: [
          {
            file: "src/webhooks/payment-callback.ts",
            change_type: "Behavior change",
            description: "Callback transaction state is normalized.",
            severity: "High",
            confidence: 0.94,
            evidence: paymentsFindings[0].evidence,
          },
        ],
        limitations: [],
        error: null,
      },
      agent_2_2: {
        status: "success",
        summary:
          "Reviewed API contract and downstream impacts. No database or broader architectural changes were identified.",
        findings: [
          {
            file: "src/webhooks/payment-callback.ts",
            change_type: "API response change",
            affected_components: ["Payment webhook consumers"],
            dependency_impact: "No dependency changes identified.",
            architecture_impact: "No architecture changes identified.",
            api_impact:
              "The response includes the normalized transaction state.",
            database_impact: "No database changes identified.",
            severity: "Medium",
            confidence: 0.88,
            evidence: paymentsFindings[0].evidence,
          },
        ],
        limitations: [],
        error: null,
      },
    },
    findings: paymentsFindings,
    limitations: [],
    metadataLimitations: [],
  }),
  makeRecord({
    id: "analysis-commerce-a91f4e2",
    repositoryId: "commerce-web",
    repository: "code2report-demo/commerce-web",
    commitId: "a91f4e2d763aa456c012b8fd1a56493",
    commitMessage: "Add saved addresses to checkout",
    author: "Jordan Lee",
    timestamp: hoursAgo(8),
    analyzedAt: hoursAgo(6),
    status: "partially_completed",
    summary:
      "Code understanding completed and identified a checkout flow change. Dependency and architecture analysis was unavailable, so those impacts remain unverified.",
    agents: {
      agent_2_1: {
        status: "success",
        summary:
          "Reviewed the checkout flow changes and identified the saved address selection path.",
        changed_files: ["src/checkout/AddressSelector.tsx"],
        affected_functions: ["selectSavedAddress"],
        affected_classes: [],
        findings: [
          {
            file: "src/checkout/AddressSelector.tsx",
            change_type: "Feature addition",
            description: "Checkout can select a previously saved address.",
            severity: "Medium",
            confidence: 0.82,
            evidence: [
              {
                file: "src/checkout/AddressSelector.tsx",
                reference: "selectSavedAddress",
              },
            ],
          },
        ],
        limitations: [],
        error: null,
      },
      agent_2_2: {
        status: "not_implemented",
        summary: "",
        findings: [],
        limitations: [
          "Dependency, architecture, API and database specialist is not connected in this workflow run.",
        ],
        error: null,
      },
    },
    findings: [
      {
        file: "src/checkout/AddressSelector.tsx",
        change_type: "Feature addition",
        description:
          "Checkout can select a previously saved address from the profile service.",
        impact: {
          code: "Adds a saved address selection path to checkout.",
          architecture: "Cross-service impact was not verified because B03 was unavailable.",
          api: "Profile service contract impact was not verified because B03 was unavailable.",
          database: "Database impact was not verified because B03 was unavailable.",
        },
        severity: "Medium",
        confidence: 0.82,
        evidence: [
          {
            file: "src/checkout/AddressSelector.tsx",
            reference: "selectSavedAddress",
          },
        ],
      },
    ],
    limitations: [
      "B03 was not implemented for this run; dependency, architecture, API and database impacts are unverified.",
    ],
    metadataLimitations: [
      "Specialist agent agent_2_2 was not implemented.",
    ],
  }),
  makeRecord({
    id: "analysis-infra-c04bb87",
    repositoryId: "platform-infra",
    repository: "code2report-demo/platform-infra",
    commitId: "c04bb87f83c464e69b1c7f82a235102",
    commitMessage: "Update worker autoscaling limits",
    author: "Sam Rivera",
    timestamp: hoursAgo(2),
    analyzedAt: hoursAgo(1),
    status: "failed",
    summary:
      "Neither specialist agent returned a usable result. No consolidated findings were produced.",
    agents: {
      agent_2_1: {
        status: "failed",
        summary: "",
        findings: [],
        limitations: ["Source retrieval failed for the changed workflow file."],
        error: "GitHub source retrieval returned an error.",
      },
      agent_2_2: {
        status: "failed",
        summary: "",
        findings: [],
        limitations: ["Repository context could not be retrieved."],
        error: "Source retrieval and repository search failed.",
      },
    },
    findings: [],
    limitations: [
      "B02 and B03 failed before returning usable analysis.",
      "No consolidated findings are available.",
    ],
    metadataLimitations: [
      "Both required specialist agents failed.",
      "Source evidence was unavailable.",
    ],
  }),
  makeRecord({
    id: "analysis-commerce-31fe2a8",
    repositoryId: "commerce-web",
    repository: "code2report-demo/commerce-web",
    commitId: "31fe2a8c449044a5e899c41281bc788",
    commitMessage: "Improve product image loading states",
    author: "Avery Patel",
    timestamp: daysAgo(1.1),
    analyzedAt: daysAgo(1),
    status: "completed",
    summary:
      "Both specialist agents completed. Product cards now expose a fallback state while images load; no API or database impacts were identified.",
    agents: {
      agent_2_1: {
        status: "success",
        summary:
          "Reviewed product card rendering and its image loading fallback.",
        changed_files: ["src/catalog/ProductCard.tsx"],
        affected_functions: ["ProductCard"],
        affected_classes: [],
        findings: [],
        limitations: [],
        error: null,
      },
      agent_2_2: {
        status: "success",
        summary:
          "No dependency, architecture, API or database impacts were identified in the reviewed changes.",
        findings: [],
        limitations: [],
        error: null,
      },
    },
    findings: [
      {
        file: "src/catalog/ProductCard.tsx",
        change_type: "UI behavior change",
        description:
          "Product cards display a fallback state while the product image loads.",
        impact: {
          code: "Provides a defined loading presentation for product imagery.",
          architecture: "No wider architecture impact was identified.",
          api: "No API impact was identified.",
          database: "No database impact was identified.",
        },
        severity: "Low",
        confidence: 0.9,
        evidence: [
          {
            file: "src/catalog/ProductCard.tsx",
            reference: "ProductCard",
          },
        ],
      },
    ],
    limitations: [],
    metadataLimitations: [],
  }),
];
