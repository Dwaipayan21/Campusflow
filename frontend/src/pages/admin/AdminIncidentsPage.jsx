import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "@/components/common/Badge";
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from "@/components/common/StateFeedback";
import { Table } from "@/components/common/Table";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { ROUTES } from "@/constants/routes";
import { adminService } from "@/services/adminService";
import { toApiError } from "@/services/apiClient";
import { incidentService } from "@/services/incidentService";
import {
  formatDateTime,
  formatPriorityLabel,
  formatStatusLabel,
  getPriorityTone,
  getStatusTone,
} from "@/utils/format";

export function AdminIncidentsPage({ onlyEscalations = false }) {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadIncidents = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = onlyEscalations
        ? await adminService.getEscalations()
        : await incidentService.getIncidents();
      setIncidents(data);
    } catch (err) {
      setError(toApiError(err).message);
    } finally {
      setIsLoading(false);
    }
  }, [onlyEscalations]);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  const columns = [
    {
      key: "incident",
      header: "Shared Incident",
      render: (row) => (
        <div>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {row.id}
          </span>
          <p className="font-medium text-[var(--text-primary)]">{row.title}</p>
          <p className="text-xs text-[var(--text-secondary)]">
            {row.location}
          </p>
        </div>
      ),
    },
    {
      key: "impact",
      header: "Complaints / Affected",
      align: "right",
      render: (row) => (
        <div className="text-xs text-[var(--gray-700)]">
          <p>{row.linkedComplaints.length} complaint(s)</p>
          <p className="text-[var(--text-muted)]">
            {row.affectedUsersCount} affected
          </p>
        </div>
      ),
    },
    {
      key: "priority",
      header: "Priority",
      render: (row) => (
        <Badge tone={getPriorityTone(row.priority)}>
          {formatPriorityLabel(row.priority)}
        </Badge>
      ),
    },
    {
      key: "aiReview",
      header: "AI Triage",
      render: (row) => (
        <Badge tone={row.isAiApproved ? "success" : "warning"}>
          {row.isAiApproved ? "Approved" : "Pending Approval"}
        </Badge>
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
      key: "updatedAt",
      header: "Updated",
      align: "right",
      render: (row) => (
        <span className="text-xs text-[var(--text-muted)]">
          {formatDateTime(row.updatedAt)}
        </span>
      ),
    },
  ];

  return (
    <RoleLayout
      pageTitle={onlyEscalations ? "Escalations" : "Shared Incidents"}
    >
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">
            {onlyEscalations ? "Escalated Incidents" : "All Shared Incidents"}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {onlyEscalations
              ? "High-priority, critical, or reopened incidents requiring immediate review."
              : "Shared campus problems grouping one or more student complaints."}
          </p>
        </div>

        {isLoading ? (
          <LoadingSkeleton variant="list" rows={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadIncidents} />
        ) : incidents.length === 0 ? (
          <EmptyState
            title={
              onlyEscalations ? "No active escalations" : "No incidents found"
            }
            description="Incidents appear here once complaints are grouped by the backend triage workflow."
            action={
              <Link
                to={ROUTES.ADMIN_DASHBOARD}
                className="inline-flex h-9 items-center rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--gray-50)]"
              >
                Back to Overview
              </Link>
            }
          />
        ) : (
          <Table
            columns={columns}
            data={incidents}
            keyExtractor={(row) => row.id}
            onRowClick={(row) => navigate(`/admin/incidents/${row.id}`)}
          />
        )}
      </div>
    </RoleLayout>
  );
}
