import StatusBadge from "../common/StatusBadge";
import type { ReportStatus } from "../../types/report";

export default function ReportStatusBadge({
  status,
}: {
  status: ReportStatus;
}) {
  return <StatusBadge status={status} />;
}
