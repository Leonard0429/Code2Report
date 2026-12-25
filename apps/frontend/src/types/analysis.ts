export type AnalysisStatus =
  | "completed"
  | "partially_completed"
  | "failed"
  | "unknown";

export type SpecialistAgentStatus =
  | "success"
  | "completed"
  | "failed"
  | "not_implemented"
  | "unknown";

export type FindingSeverity = "Critical" | "High" | "Medium" | "Low";

export interface CommitInformation {
  author?: string;
  timestamp?: string;
  github_url?: string;
}

export interface AnalysisImpact {
  code: string;
  architecture: string;
  api: string;
  database: string;
}

export interface AnalysisFinding {
  file: string;
  change_type: string;
  description: string;
  impact: AnalysisImpact;
  severity: FindingSeverity;
  confidence: number;
  evidence: unknown[];
}

export interface SpecialistAgentFinding {
  file?: string;
  change_type?: string;
  description?: string;
  affected_components?: string[];
  dependency_impact?: string;
  architecture_impact?: string;
  api_impact?: string;
  database_impact?: string;
  severity?: FindingSeverity;
  confidence?: number;
  evidence?: unknown[];
  [key: string]: unknown;
}

export interface SpecialistAgentResult {
  status: SpecialistAgentStatus;
  summary?: string;
  evidence?: unknown[];
  findings?: SpecialistAgentFinding[];
  changed_files?: unknown[];
  affected_functions?: unknown[];
  affected_classes?: unknown[];
  code_findings?: unknown[];
  limitations?: unknown[];
  error?: unknown;
}

export interface AnalysisAgents {
  agent_2_1?: SpecialistAgentResult;
  agent_2_2?: SpecialistAgentResult;
  [agentId: string]: SpecialistAgentResult | undefined;
}

export interface AnalysisMetadata {
  analysis_complete: boolean;
  limitations: unknown[];
  [key: string]: unknown;
}

export interface B01AnalysisResult {
  agent: string;
  event: string;
  repository: string;
  commit_id: string;
  commit_message: string;
  analysis_status: AnalysisStatus;
  summary: string;
  agents: AnalysisAgents;
  findings: AnalysisFinding[];
  limitations: unknown[];
  metadata: AnalysisMetadata;
}

export interface AnalysisRecord {
  id: string;
  project: string;
  agent_id: string;
  agent_name: string;
  analysis_status: AnalysisStatus;
  repository: string;
  commit_id: string;
  commit_message: string;
  summary: string;
  agents: AnalysisAgents;
  findings: AnalysisFinding[];
  limitations: unknown[];
  generated_at: string;
  raw_result: B01AnalysisResult;
  repository_id: string;
  commit_information: CommitInformation;
}
