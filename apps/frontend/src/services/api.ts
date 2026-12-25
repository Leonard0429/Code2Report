import type { AnalysisRecord } from "../types/analysis";
import type {
  DocumentUpdate,
  NewDocumentInput,
  TechnicalDocument,
} from "../types/documentation";
import type { Repository, NewRepositoryInput, RepositorySettings } from "../types/repository";
import type { NewReportInput, ReportUpdate, TechnicalReport } from "../types/report";
import { createRepositoryRecord } from "../data/repositoryMockData";
import { buildReportFromAnalysis } from "../data/reportMockData";
import { demoAnalysisRecords } from "../data/analysisMockData";
import { demoDocuments } from "../data/documentationMockData";
import { demoReportRecords } from "../data/reportMockData";
import { demoRepositories } from "../data/repositoryMockData";

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000"}/api/v1`;
let demoSeedComplete = false;
let demoSeedPromise: Promise<void> | null = null;

export const hasCompletedDemoSeed = () => demoSeedComplete;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError(0, "The Code2Report API is not reachable.");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { detail?: unknown } | null;
    const detail = typeof body?.detail === "string" ? body.detail : `Request failed (${response.status}).`;
    throw new ApiError(response.status, detail);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

const json = (method: string, body?: unknown): RequestInit => ({
  method,
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

const mapDocument = (document: TechnicalDocument): TechnicalDocument => ({
  ...document,
  demoRecord: Boolean(document.sourceKey),
});

export const api = {
  listRepositories: () => request<Repository[]>("/repositories"),
  createRepository: (record: Repository) =>
    request<Repository>("/repositories", json("POST", { id: record.id, record })),
  updateRepository: (record: Repository) =>
    request<Repository>(`/repositories/${encodeURIComponent(record.id)}`, json("PUT", { id: record.id, record })),
  deleteRepository: (id: string) => request<void>(`/repositories/${encodeURIComponent(id)}`, json("DELETE")),
  listAnalyses: () => request<AnalysisRecord[]>("/analyses"),
  createAnalysis: (record: AnalysisRecord) =>
    request<AnalysisRecord>("/analyses", json("POST", {
      id: record.id,
      repositoryId: record.repository_id,
      commitId: record.commit_id,
      analysisStatus: record.analysis_status,
      generatedAt: record.generated_at,
      b01Json: record.raw_result,
      record,
    })),
  updateAnalysis: (record: AnalysisRecord) =>
    request<AnalysisRecord>(`/analyses/${encodeURIComponent(record.id)}`, json("PUT", {
      id: record.id,
      repositoryId: record.repository_id,
      commitId: record.commit_id,
      analysisStatus: record.analysis_status,
      generatedAt: record.generated_at,
      b01Json: record.raw_result,
      record,
    })),
  deleteAnalysis: (id: string) => request<void>(`/analyses/${encodeURIComponent(id)}`, json("DELETE")),
  listReports: () => request<TechnicalReport[]>("/reports"),
  createReport: (record: TechnicalReport) =>
    request<TechnicalReport>("/reports", json("POST", {
      id: record.id,
      repositoryId: record.repositoryId,
      analysisId: record.analysisId,
      reportType: record.type,
      status: record.status,
      record,
    })),
  updateReport: (record: TechnicalReport) =>
    request<TechnicalReport>(`/reports/${encodeURIComponent(record.id)}`, json("PUT", {
      id: record.id,
      repositoryId: record.repositoryId,
      analysisId: record.analysisId,
      reportType: record.type,
      status: record.status,
      record,
    })),
  archiveReport: (id: string) => request<void>(`/reports/${encodeURIComponent(id)}`, json("DELETE")),
  listDocuments: async () => (await request<TechnicalDocument[]>("/documents")).map(mapDocument),
  createDocument: async (input: NewDocumentInput & { latestCommitSha?: string | null }, sourceKey: string, versions?: TechnicalDocument["versions"]) => mapDocument(
    await request<TechnicalDocument>("/documents", json("POST", {
      ...input,
      sourceKey,
      ...(versions ? { versions } : {}),
    })),
  ),
  updateDocument: (id: string, update: DocumentUpdate & { latestCommitSha?: string | null }, repositoryId: string, sourceKey?: string | null) =>
    request<TechnicalDocument>(`/documents/${encodeURIComponent(id)}`, json("PUT", {
      ...update,
      repositoryId,
      ...(sourceKey ? { sourceKey } : {}),
    })).then(mapDocument),
  archiveDocument: (id: string) => request<void>(`/documents/${encodeURIComponent(id)}`, json("DELETE")),
};

export function readLegacyDocuments(): TechnicalDocument[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem("code2report.documentation.v1") ?? "null");
    if (Array.isArray(stored)) {
      return stored.filter((item): item is TechnicalDocument =>
        typeof item === "object" && item !== null && typeof item.id === "string" && Array.isArray(item.versions),
      );
    }
  } catch {
    // Keep seeding from the source fixtures if browser storage is corrupt.
  }
  return [];
}

export function seedDemoRecords(): Promise<void> {
  if (!demoSeedPromise) {
    demoSeedPromise = importDemoRecords().catch((error: unknown) => {
      demoSeedPromise = null;
      throw error;
    });
  }
  return demoSeedPromise;
}

async function importDemoRecords(): Promise<void> {
  demoSeedComplete = false;
  for (const repository of demoRepositories) {
    try { await api.createRepository(repository); } catch (error) { if (!(error instanceof ApiError) || error.status !== 409) throw error; }
  }

  for (const analysis of demoAnalysisRecords) {
    try { await api.createAnalysis(analysis); } catch (error) { if (!(error instanceof ApiError) || error.status !== 409) throw error; }
  }

  for (const report of demoReportRecords) {
    try { await api.createReport(report); } catch (error) { if (!(error instanceof ApiError) || error.status !== 409) throw error; }
  }

  const legacy = readLegacyDocuments();
  const source = new Map<string, TechnicalDocument>();
  const demoIds = new Set(demoDocuments.map((document) => document.id));
  for (const document of [...demoDocuments, ...legacy]) {
    const key = document.sourceKey ?? (demoIds.has(document.id) ? `demo:${document.id}` : `browser:${document.id}`);
    source.set(key, document);
  }
  for (const [sourceKey, document] of source) {
    const input: NewDocumentInput = {
      title: document.title,
      repositoryId: document.repositoryId,
      category: document.category,
      status: document.status,
      content: document.content,
      relatedAnalysisId: document.relatedAnalysisId,
      relatedReportId: document.relatedReportId,
    };
    try { await api.createDocument(input, sourceKey, document.versions); } catch (error) { if (!(error instanceof ApiError) || error.status !== 409) throw error; }
  }
  demoSeedComplete = true;
}

export function createRepository(input: NewRepositoryInput): Repository {
  return createRepositoryRecord(input);
}

export function createReportFromAnalysis(
  input: NewReportInput,
  analysis: AnalysisRecord,
  repositoryName: string,
): TechnicalReport {
  return buildReportFromAnalysis(input, analysis, repositoryName);
}

export function withRepositorySettings(repository: Repository, settings: RepositorySettings): Repository {
  return { ...repository, settings };
}

export function withReportUpdate(report: TechnicalReport, update: ReportUpdate): TechnicalReport {
  return {
    ...report,
    ...update,
    metadata: { ...report.metadata, updatedAt: new Date().toISOString() },
  };
}
