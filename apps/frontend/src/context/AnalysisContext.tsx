import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { demoAnalysisRecords } from "../data/analysisMockData";
import { api } from "../services/api";
import type { AnalysisRecord } from "../types/analysis";

interface AnalysisContextValue {
  analyses: AnalysisRecord[];
  loading: boolean;
  error: string | null;
  loadError: string | null;
  createAnalysis: (record: AnalysisRecord) => Promise<AnalysisRecord>;
  updateAnalysis: (record: AnalysisRecord) => Promise<void>;
  deleteAnalysis: (analysisId: string) => Promise<void>;
}

const AnalysisContext = createContext<AnalysisContextValue | null>(null);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const [analyses, setAnalyses] = useState(demoAnalysisRecords);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.listAnalyses().then((records) => {
      if (active) {
        setAnalyses(records);
        setError(null);
        setLoadError(null);
      }
    }).catch((reason: unknown) => {
      if (active) {
        const message = reason instanceof Error ? reason.message : "Could not load analyses.";
        setError(message);
        setLoadError(message);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const createAnalysis = useCallback(async (record: AnalysisRecord) => {
    try {
      const saved = await api.createAnalysis(record);
      setAnalyses((current) => [saved, ...current.filter((item) => item.id !== saved.id)]);
      setError(null);
      return saved;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save analysis.");
      throw reason;
    }
  }, []);

  const updateAnalysis = useCallback(async (record: AnalysisRecord) => {
    try {
      const saved = await api.updateAnalysis(record);
      setAnalyses((current) => current.map((item) => item.id === saved.id ? saved : item));
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update analysis.");
      throw reason;
    }
  }, []);

  const deleteAnalysis = useCallback(async (analysisId: string) => {
    try {
      await api.deleteAnalysis(analysisId);
      setAnalyses((current) => current.filter((item) => item.id !== analysisId));
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete analysis.");
      throw reason;
    }
  }, []);

  const value = useMemo(() => ({ analyses, loading, error, loadError, createAnalysis, updateAnalysis, deleteAnalysis }),
    [analyses, loading, error, loadError, createAnalysis, updateAnalysis, deleteAnalysis]);
  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>;
}

export function useAnalyses() {
  const context = useContext(AnalysisContext);
  if (!context) throw new Error("useAnalyses must be used within an AnalysisProvider");
  return context;
}
