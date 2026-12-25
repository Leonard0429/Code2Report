function renderInline(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          className="rounded bg-background px-1 py-0.5 font-mono text-accent"
          key={index}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong className="font-semibold text-foreground" key={index}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export default function MarkdownPreview({ content }: { content: string }) {
  return (
    <article className="min-h-48 rounded-lg border border-border bg-background px-4 py-4">
      {content.trim() ? (
        <div className="space-y-3">
          {content.split("\n").map((line, index) => {
            const trimmed = line.trim();
            if (!trimmed) return null;
            if (trimmed.startsWith("# ")) {
              return (
                <h1
                  className="text-xl font-semibold tracking-tight text-foreground"
                  key={index}
                >
                  {renderInline(trimmed.slice(2))}
                </h1>
              );
            }
            if (trimmed.startsWith("## ")) {
              return (
                <h2
                  className="pt-2 text-base font-semibold text-foreground"
                  key={index}
                >
                  {renderInline(trimmed.slice(3))}
                </h2>
              );
            }
            if (trimmed.startsWith("### ")) {
              return (
                <h3
                  className="pt-1 text-sm font-semibold text-foreground"
                  key={index}
                >
                  {renderInline(trimmed.slice(4))}
                </h3>
              );
            }
            if (trimmed.startsWith("> ")) {
              return (
                <blockquote
                  className="border-l-2 border-[#5276a4] pl-3 text-xs italic text-muted"
                  key={index}
                >
                  {renderInline(trimmed.slice(2))}
                </blockquote>
              );
            }
            if (/^[-*]\s/.test(trimmed)) {
              return (
                <p
                  className="relative pl-4 text-sm leading-6 text-muted before:absolute before:left-1 before:top-[0.7em] before:size-1 before:rounded-full before:bg-accent"
                  key={index}
                >
                  {renderInline(trimmed.slice(2))}
                </p>
              );
            }
            if (/^\d+\.\s/.test(trimmed)) {
              return (
                <p className="text-sm leading-6 text-muted" key={index}>
                  {renderInline(trimmed)}
                </p>
              );
            }
            return (
              <p className="text-sm leading-6 text-muted" key={index}>
                {renderInline(trimmed)}
              </p>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-subtle">Markdown preview will appear here.</p>
      )}
    </article>
  );
}
