import type { ReportSection } from "../../types/report";

function ContentLines({ content }: { content: string }) {
  return (
    <div className="space-y-2 text-sm leading-6 text-muted">
      {content.split("\n").map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith("### ")) {
          return (
            <h4
              className="pt-2 text-sm font-semibold text-foreground"
              key={`${index}-${trimmed}`}
            >
              {trimmed.slice(4)}
            </h4>
          );
        }

        if (trimmed.startsWith("- ")) {
          return (
            <p
              className="relative pl-4 before:absolute before:left-1 before:top-[0.7em] before:size-1 before:rounded-full before:bg-accent"
              key={`${index}-${trimmed}`}
            >
              {trimmed.slice(2).replace(/\*\*/g, "")}
            </p>
          );
        }

        return (
          <p key={`${index}-${trimmed}`}>{trimmed.replace(/\*\*/g, "")}</p>
        );
      })}
    </div>
  );
}

export default function ReportContent({
  sections,
}: {
  sections: ReportSection[];
}) {
  return (
    <div className="divide-y divide-border">
      {sections.map((section) => (
        <section className="px-4 py-5 sm:px-6" key={section.id}>
          <h2 className="mb-3 text-sm font-semibold text-foreground">
            {section.title}
          </h2>
          {section.content ? (
            <ContentLines content={section.content} />
          ) : (
            <p className="text-sm text-subtle">No content was provided.</p>
          )}
        </section>
      ))}
    </div>
  );
}
