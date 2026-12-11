import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/common/Card";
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

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [attentionIncidents, setAttentionIncidents] = useState([]);
  const [decisions, setDecisions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [summaryData, incidentsData, decisionsData] = await Promise.all([
        adminService.getDashboardSummary(),
        incidentService.getIncidents(),
        adminService.getAiDecisions(),
      ]);
      setSummary(summaryData);
      setAttentionIncidents(
        incidentsData.filter(
          (i) =>
            !i.isAiApproved ||
            i.status === "pending_review" ||
            i.status === "reopened" ||
            i.priority === "high" ||
            i.priority === "critical"
        )
      );
      setDecisions(decisionsData);
    } catch (err) {
      setError(toApiError(err).message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const attentionColumns = [
    {
      key: "incident",
      header: "Incident",
      render: (row) => (
        <div>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {row.id}
          </span>
          <p className="font-medium text-[var(--text-primary)]">{row.title}</p>
          <p className="text-xs text-[var(--text-secondary)]">
            {row.department} | {row.location}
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

  const decisionColumns = [
    {
      key: "incident",
      header: "Incident",
      render: (row) => (
        <div>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {row.incidentId}
          </span>
          <p className="font-medium text-[var(--text-primary)]">
            {row.incidentTitle}
          </p>
        </div>
      ),
    },
    {
      key: "priority",
      header: "Priority (AI vs Approved)",
      render: (row) => (
        <div className="flex flex-wrap items-center justify-end gap-1.5 text-xs sm:justify-start">
          <Badge tone={getPriorityTone(row.recommendedPriority)}>
            AI: {formatPriorityLabel(row.recommendedPriority)}
          </Badge>
          <span className="text-[var(--gray-400)]">/</span>
          <Badge tone={getPriorityTone(row.approvedPriority)}>
            Final: {formatPriorityLabel(row.approvedPriority)}
          </Badge>
        </div>
      ),
    },
    {
      key: "department",
      header: "Approved Department",
      render: (row) => (
        <div>
          <p className="text-sm text-[var(--gray-800)]">
            {row.approvedDepartment}
          </p>
          {row.wasOverridden && (
            <p className="text-xs text-[var(--warning-700)]">
              Overridden{row.overrideReason ? `: ${row.overrideReason}` : ""}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "reviewedBy",
      header: "Reviewed By",
      align: "right",
      render: (row) => (
        <div className="text-xs text-[var(--text-secondary)]">
          <p className="font-medium text-[var(--text-primary)]">
            {row.reviewedBy}
          </p>
          <p>{formatDateTime(row.reviewedAt)}</p>
        </div>
      ),
    },
  ];

  return (
    <RoleLayout pageTitle="Admin Dashboard">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              Admin Operations Overview
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Review AI triage recommendations, manage incident resolution, and
              monitor pending work.
            </p>
          </div>
          <Link
            to={ROUTES.ADMIN_INCIDENTS}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-600)] px-4 text-sm font-medium text-white shadow-xs transition-all duration-150 hover:bg-[var(--accent-700)] active:scale-[0.99]"
          >
            <span>Manage Incidents</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <LoadingSkeleton variant="cards" rows={3} />
            <LoadingSkeleton variant="list" rows={3} />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : (
          <>
            {summary && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  {
                    label: "Total Complaints",
                    value: summary.totalComplaintsCount,
                  },
                  {
                    label: "Active Incidents",
                    value: summary.activeIncidentsCount,
                  },
                  {
                    label: "Pending Incidents",
                    value: summary.pendingIncidentsCount,
                  },
                  {
                    label: "Resolved Incidents",
                    value: summary.resolvedIncidentsCount,
                  },
                  {
                    label: "High-Priority",
                    value: summary.highPriorityIncidentsCount,
                  },
                  {
                    label: "Pending AI Review",
                    value: summary.pendingAiReviewsCount,
                  },
                ].map((metric) => (
                  <Card key={metric.label} className="h-full">
                    <CardContent className="flex h-full flex-col justify-between">
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        {metric.label}
                      </p>
                      <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                        {metric.value}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Incidents Requiring Attention</CardTitle>
                <CardDescription>
                  Pending AI reviews, high-priority incidents, and reopened
                  issues.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {attentionIncidents.length === 0 ? (
                  <EmptyState
                    title="No incidents requiring immediate attention"
                    description="All active incidents have been reviewed and are progressing."
                    action={
                      <Link
                        to={ROUTES.ADMIN_INCIDENTS}
                        className="inline-flex h-9 items-center rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--gray-50)]"
                      >
                        View all incidents
                      </Link>
                    }
                  />
                ) : (
                  <Table
                    columns={attentionColumns}
                    data={attentionIncidents}
                    keyExtractor={(row) => row.id}
                    onRowClick={(row) => navigate(`/admin/incidents/${row.id}`)}
                  />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI Decision Audit History</CardTitle>
                <CardDescription>
                  Record of AI recommendations approved or overridden by campus
                  administrators.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {decisions.length === 0 ? (
                  <EmptyState
                    title="No AI decisions recorded yet"
                    description="Approve or override an incident recommendation to log the decision here."
                    action={
                      <Link
                        to={ROUTES.ADMIN_INCIDENTS}
                        className="inline-flex h-9 items-center rounded-[var(--radius-control)] bg-[var(--accent-600)] px-3.5 text-sm font-medium text-white hover:bg-[var(--accent-700)]"
                      >
                        View Incidents
                      </Link>
                    }
                  />
                ) : (
                  <Table
                    columns={decisionColumns}
                    data={decisions}
                    keyExtractor={(row) => row.id}
                    onRowClick={(row) =>
                      navigate(`/admin/incidents/${row.incidentId}`)
                    }
                  />
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </RoleLayout>
  );
}
