import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { Card, CardContent } from "@/components/common/Card";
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

export function StudentDashboardPage() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadComplaints = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await complaintService.getMyComplaints();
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
      key: "status",
      header: "Status",
      render: (row) => (
        <div className="flex flex-col items-end gap-1 sm:items-start">
          <Badge tone={getStatusTone(row.status)}>
            {formatStatusLabel(row.status)}
          </Badge>
          {row.incidentId && (
            <span className="font-mono text-xs text-[var(--text-muted)]">
              Incident: {row.incidentId}
            </span>
          )}
        </div>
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

  const openCount = complaints.filter(
    (c) => c.status !== "verified" && c.status !== "resolved"
  ).length;
  const linkedCount = complaints.filter((c) => Boolean(c.incidentId)).length;

  return (
    <RoleLayout pageTitle="Student Workspace">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              My Complaints
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Track your submitted campus reports and linked shared incidents.
            </p>
          </div>
          <Link
            to={ROUTES.STUDENT_NEW_COMPLAINT}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-[var(--accent-600)] px-4 text-sm font-medium text-white shadow-xs transition-all duration-150 hover:bg-[var(--accent-700)] active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New Complaint
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Total Submitted
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {complaints.length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Active Complaints
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {openCount}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Linked to Incident
              </p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                {linkedCount}
              </p>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <LoadingSkeleton variant="list" rows={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={loadComplaints} />
        ) : complaints.length === 0 ? (
          <EmptyState
            title="No complaints submitted yet"
            description="Report a campus issue such as Wi-Fi, water, electricity, sanitation, or classroom equipment."
            action={
              <Button onClick={() => navigate(ROUTES.STUDENT_NEW_COMPLAINT)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Submit first complaint
              </Button>
            }
          />
        ) : (
          <Table
            columns={columns}
            data={complaints}
            keyExtractor={(row) => row.id}
            onRowClick={(row) => navigate(`/student/complaints/${row.id}`)}
          />
        )}
      </div>
    </RoleLayout>
  );
}
