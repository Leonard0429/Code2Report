import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { seedDemoRecords } from "../../services/api";

export default function BackendBootstrap({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    seedDemoRecords().catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : "Backend data could not be loaded.");
    }).finally(() => {
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, []);

  if (!ready) {
    return <main aria-live="polite" className="flex min-h-screen items-center justify-center bg-background px-6 text-sm text-muted">Loading Code2Report data…</main>;
  }

  return (
    <>
      {error && (
        <div className="border-b border-amber-800 bg-amber-950/60 px-4 py-2 text-center text-xs text-amber-100" role="status">
          The API could not be reached. Existing demo data remains available; changes need a connection to save. {error}
        </div>
      )}
      {children}
    </>
  );
}
