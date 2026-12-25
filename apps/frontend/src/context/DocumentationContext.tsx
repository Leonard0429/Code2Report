import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { demoDocuments } from "../data/documentationMockData";
import { api, hasCompletedDemoSeed } from "../services/api";
import type { DocumentUpdate, NewDocumentInput, TechnicalDocument } from "../types/documentation";
import { useAnalyses } from "./AnalysisContext";
import { useReports } from "./ReportContext";

const DOCUMENTATION_STORAGE_KEY = "code2report.documentation.v1";

function loadDocuments(): TechnicalDocument[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(DOCUMENTATION_STORAGE_KEY) ?? "null");
    if (Array.isArray(stored) && stored.every((document) =>
      typeof document === "object" && document !== null && typeof document.id === "string" && Array.isArray(document.versions),
    )) return stored as TechnicalDocument[];
  } catch {
    // Fall back to the checked-in demo fixture when browser storage is unavailable.
  }
  return demoDocuments;
}

interface DocumentationContextValue {
  documents: TechnicalDocument[];
  loading: boolean;
  error: string | null;
  loadError: string | null;
  createDocument: (input: NewDocumentInput) => Promise<TechnicalDocument>;
  updateDocument: (documentId: string, update: DocumentUpdate) => Promise<void>;
  archiveDocument: (documentId: string) => Promise<void>;
}

const DocumentationContext = createContext<DocumentationContextValue | null>(null);

export function DocumentationProvider({ children }: { children: ReactNode }) {
  const { analyses } = useAnalyses();
  const { reports } = useReports();
  const [documents, setDocuments] = useState<TechnicalDocument[]>(loadDocuments);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.listDocuments().then((records) => {
      if (active) {
        setDocuments(records);
        setError(null);
        setLoadError(null);
      }
    }).catch((reason: unknown) => {
      if (active) {
        const message = reason instanceof Error ? reason.message : "Could not load documentation.";
        setError(message);
        setLoadError(message);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!hasCompletedDemoSeed()) return;
    try { window.localStorage.setItem(DOCUMENTATION_STORAGE_KEY, JSON.stringify(documents)); }
    catch { /* Browser storage is a local fallback; PostgreSQL remains authoritative. */ }
  }, [documents]);

  const createDocument = useCallback(async (input: NewDocumentInput) => {
    const analysis = analyses.find((item) => item.id === input.relatedAnalysisId);
    const report = reports.find((item) => item.id === input.relatedReportId);
    try {
      const saved = await api.createDocument({
        ...input,
        latestCommitSha: analysis?.commit_id ?? report?.commitId ?? null,
      }, `browser:${crypto.randomUUID()}`);
      setDocuments((current) => [saved, ...current.filter((document) => document.id !== saved.id)]);
      setError(null);
      return saved;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save documentation.");
      throw reason;
    }
  }, [analyses, reports]);

  const updateDocument = useCallback(async (documentId: string, update: DocumentUpdate) => {
    const current = documents.find((document) => document.id === documentId);
    if (!current) return;
    const analysis = analyses.find((item) => item.id === update.relatedAnalysisId);
    const report = reports.find((item) => item.id === update.relatedReportId);
    const latestCommitSha = analysis?.commit_id ?? report?.commitId ?? current.latestCommitSha;
    try {
      const saved = await api.updateDocument(documentId, { ...update, latestCommitSha }, current.repositoryId, current.sourceKey);
      setDocuments((items) => items.map((document) => document.id === documentId ? saved : document));
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update documentation.");
      throw reason;
    }
  }, [analyses, documents, reports]);

  const archiveDocument = useCallback(async (documentId: string) => {
    try {
      await api.archiveDocument(documentId);
      const updatedAt = new Date().toISOString();
      setDocuments((current) => current.map((document) => document.id === documentId
        ? { ...document, status: "archived", updatedAt }
        : document));
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not archive documentation.");
      throw reason;
    }
  }, []);

  const value = useMemo(() => ({ documents, loading, error, loadError, createDocument, updateDocument, archiveDocument }),
    [documents, loading, error, loadError, createDocument, updateDocument, archiveDocument]);
  return <DocumentationContext.Provider value={value}>{children}</DocumentationContext.Provider>;
}

export function useDocumentation() {
  const context = useContext(DocumentationContext);
  if (!context) throw new Error("useDocumentation must be used within a DocumentationProvider");
  return context;
}
