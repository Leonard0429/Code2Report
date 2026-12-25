import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  demoReportRecords,
} from "../data/reportMockData";
import { api, createReportFromAnalysis, withReportUpdate } from "../services/api";
import type {
  NewReportInput,
  ReportUpdate,
  TechnicalReport,
} from "../types/report";
import { useRepositories } from "./RepositoryContext";
import { useAnalyses } from "./AnalysisContext";

interface ReportContextValue {
  reports: TechnicalReport[];
  loading: boolean;
  error: string | null;
  loadError: string | null;
  generateReport: (input: NewReportInput) => Promise<TechnicalReport | null>;
  updateReport: (reportId: string, update: ReportUpdate) => Promise<void>;
  archiveReport: (reportId: string) => Promise<void>;
}

const ReportContext = createContext<ReportContextValue | null>(null);

export function ReportProvider({ children }: { children: ReactNode }) {
  const { repositories } = useRepositories();
  const { analyses } = useAnalyses();
  const [reports, setReports] = useState<TechnicalReport[]>(demoReportRecords);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.listReports().then((records) => {
      if (active) {
        setReports(records);
        setError(null);
        setLoadError(null);
      }
    }).catch((reason: unknown) => {
      if (active) {
        const message = reason instanceof Error ? reason.message : "Could not load reports.";
        setError(message);
        setLoadError(message);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const generateReport = useCallback(
    async (input: NewReportInput) => {
      const analysis = analyses.find(
        (record) =>
          record.id === input.analysisId &&
          record.repository_id === input.repositoryId,
      );
      const repository = repositories.find(
        (item) => item.id === input.repositoryId,
      );

      if (!analysis || !repository) {
        return null;
      }

      const report = createReportFromAnalysis(input, analysis, repository.name);
      try {
        const saved = await api.createReport(report);
        setReports((current) => [saved, ...current]);
        setError(null);
        return saved;
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Could not save report.");
        throw reason;
      }
    },
    [analyses, repositories],
  );

  const updateReport = useCallback(
    async (reportId: string, update: ReportUpdate) => {
      const current = reports.find((report) => report.id === reportId);
      if (!current) return;
      try {
        const saved = await api.updateReport(withReportUpdate(current, update));
        setReports((items) => items.map((report) => report.id === reportId ? saved : report));
        setError(null);
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Could not update report.");
        throw reason;
      }
    },
    [reports],
  );

  const archiveReport = useCallback(async (reportId: string) => {
    try {
      await api.archiveReport(reportId);
      const updatedAt = new Date().toISOString();
      setReports((current) => current.map((report) => report.id === reportId
        ? { ...report, status: "archived", metadata: { ...report.metadata, updatedAt } }
        : report));
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not archive report.");
      throw reason;
    }
  }, []);

  const value = useMemo(
    () => ({ reports, loading, error, loadError, generateReport, updateReport, archiveReport }),
    [reports, loading, error, loadError, generateReport, updateReport, archiveReport],
  );

  return <ReportContext.Provider value={value}>{children}</ReportContext.Provider>;
}

export function useReports() {
  const context = useContext(ReportContext);

  if (!context) {
    throw new Error("useReports must be used within a ReportProvider");
  }

  return context;
}
