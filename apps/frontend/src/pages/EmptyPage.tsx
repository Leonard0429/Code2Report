import { CircleDashed } from "lucide-react";
import EmptyState from "../components/common/EmptyState";
import PageHeader from "../components/common/PageHeader";

interface EmptyPageProps {
  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;
}

export default function EmptyPage({
  title,
  description,
  emptyTitle,
  emptyDescription,
}: EmptyPageProps) {
  return (
    <>
      <PageHeader description={description} title={title} />
      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <EmptyState
          description={emptyDescription}
          icon={CircleDashed}
          title={emptyTitle}
        />
      </section>
    </>
  );
}
