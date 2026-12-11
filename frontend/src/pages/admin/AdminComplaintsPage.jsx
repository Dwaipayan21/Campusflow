import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/common/Badge";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from "@/components/common/StateFeedback";
import { Table } from "@/components/common/Table";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { ROUTES } from "@/constants/routes";
import { toApiError } from "@/services/apiClient";
import { complaintService } from "@/services/complaintService";
import {
  formatDateTime,
  formatStatusLabel,
  getStatusTone,
} from "@/utils/format";

export function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadComplaints = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await complaintService.getAllComplaints();
      setComplaints(data);
    } catch (err) {
      setError(toApiError(err).message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const columns = [
    {
      key: "id",
      header: "Complaint",
      render: (row) => (
        <div>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {row.id}
          </span>
          <p className="font-medium text-[var(--text-primary)]">{row.title}</p>
          <p className="text-xs text-[var(--text-secondary)]">
            {row.studentName}
          </p>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <span className="text-sm text-[var(--gray-700)]">{row.category}</span>
      ),
    },
    {
      key: "location",
      header: "Location",
      render: (row) => (
        <span className="text-sm text-[var(--text-secondary)]">
          {row.location}
        </span>
      ),
    },
    {
      key: "incidentId",
      header: "Linked Incident",
      render: (row) =>
        row.incidentId ? (
          <Link
            to={`/admin/incidents/${row.incidentId}`}
            className="font-mono text-xs font-medium text-[var(--accent-700)] hover:underline"
          >
            {row.incidentId}
          </Link>
        ) : (
          <span className="text-xs text-[var(--text-muted)]">Unlinked</span>
        ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge tone={getStatusTone(row.status)}>
          {formatStatusLabel(row.status)}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      header: "Submitted",
      align: "right",
      render: (row) => (
        <span className="text-xs text-[var(--text-muted)]">
          {formatDateTime(row.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <RoleLayout pageTitle="All Complaints">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            All Student Complaints
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Individual campus reports submitted by students and their linked
            shared incidents.
          </p>
        </div>

        {isLoading ? (
          <LoadingSkeleton variant="list" rows={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadComplaints} />
        ) : complaints.length === 0 ? (
          <EmptyState
            title="No complaints submitted yet"
            description="Student complaints will appear here once submitted."
            action={
              <Link
                to={ROUTES.ADMIN_DASHBOARD}
                className="inline-flex h-9 items-center rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--gray-50)]"
              >
                Back to Dashboard
              </Link>
            }
          />
        ) : (
          <Table
            columns={columns}
            data={complaints}
            keyExtractor={(row) => row.id}
          />
        )}
      </div>
    </RoleLayout>
  );
}
