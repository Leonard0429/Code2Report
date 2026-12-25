import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { demoRepositories } from "../data/repositoryMockData";
import { api, createRepository } from "../services/api";
import type {
  NewRepositoryInput,
  Repository,
  RepositorySettings,
} from "../types/repository";

interface RepositoryContextValue {
  repositories: Repository[];
  loading: boolean;
  error: string | null;
  loadError: string | null;
  addRepository: (input: NewRepositoryInput) => Promise<Repository>;
  updateRepositorySettings: (
    repositoryId: string,
    settings: RepositorySettings,
  ) => Promise<void>;
  deleteRepository: (repositoryId: string) => Promise<void>;
}

const RepositoryContext = createContext<RepositoryContextValue | null>(null);

export function RepositoryProvider({ children }: { children: ReactNode }) {
  const [repositories, setRepositories] = useState<Repository[]>(demoRepositories);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.listRepositories().then((records) => {
      if (active) {
        setRepositories(records);
        setError(null);
        setLoadError(null);
      }
    }).catch((reason: unknown) => {
      if (active) {
        const message = reason instanceof Error ? reason.message : "Could not load repositories.";
        setError(message);
        setLoadError(message);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const addRepository = useCallback(async (input: NewRepositoryInput) => {
    try {
      const repository = await api.createRepository(createRepository(input));
      setRepositories((current) => [repository, ...current]);
      setError(null);
      return repository;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save repository.");
      throw reason;
    }
  }, []);

  const updateRepositorySettings = useCallback(
    async (repositoryId: string, settings: RepositorySettings) => {
      const current = repositories.find((repository) => repository.id === repositoryId);
      if (!current) return;
      try {
        const saved = await api.updateRepository({ ...current, settings });
        setRepositories((items) => items.map((repository) => repository.id === repositoryId ? saved : repository));
        setError(null);
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Could not save repository settings.");
        throw reason;
      }
    },
    [repositories],
  );

  const deleteRepository = useCallback(async (repositoryId: string) => {
    try {
      await api.deleteRepository(repositoryId);
      setRepositories((items) => items.filter((repository) => repository.id !== repositoryId));
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete repository.");
      throw reason;
    }
  }, []);

  const value = useMemo(
    () => ({ repositories, loading, error, loadError, addRepository, updateRepositorySettings, deleteRepository }),
    [repositories, loading, error, loadError, addRepository, updateRepositorySettings, deleteRepository],
  );

  return (
    <RepositoryContext.Provider value={value}>
      {children}
    </RepositoryContext.Provider>
  );
}

export function useRepositories() {
  const context = useContext(RepositoryContext);

  if (!context) {
    throw new Error("useRepositories must be used within a RepositoryProvider");
  }

  return context;
}
