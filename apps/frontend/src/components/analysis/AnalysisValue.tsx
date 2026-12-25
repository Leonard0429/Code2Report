export function formatAnalysisValue(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (value === null || value === undefined) {
    return "";
  }

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return "Value could not be displayed.";
  }
}

export default function AnalysisValue({
  value,
  className = "",
}: {
  value: unknown;
  className?: string;
}) {
  const formatted = formatAnalysisValue(value);

  if (!formatted) {
    return null;
  }

  return (
    <pre
      className={`whitespace-pre-wrap break-words font-sans text-xs leading-5 text-muted ${className}`}
    >
      {formatted}
    </pre>
  );
}
