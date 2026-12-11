import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, Paperclip, Users } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Button } from "@/components/common/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/common/Card";
import {
  FormField,
  inputBaseClassName,
  textareaBaseClassName,
} from "@/components/common/FormField";
import { ErrorState, LoadingSkeleton } from "@/components/common/StateFeedback";
import { StatusTimeline } from "@/components/common/StatusTimeline";
import { Table } from "@/components/common/Table";
import { Toast } from "@/components/common/Toast";
import { RoleLayout } from "@/components/layout/RoleLayout";
import {
  ADMIN_INCIDENT_STATUSES,
  ALLOWED_ATTACHMENT_TYPES,
  CAMPUS_CATEGORIES,
  DEPARTMENTS,
  MAX_ATTACHMENT_SIZE_BYTES,
  PRIORITIES,
} from "@/constants/domain";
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

export function IncidentIntelligencePage() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState(
    CAMPUS_CATEGORIES[0]
  );
  const [selectedPriority, setSelectedPriority] = useState("medium");
  const [selectedDepartment, setSelectedDepartment] = useState(DEPARTMENTS[0]);
  const [overrideReason, setOverrideReason] = useState("");
  const [isApproving, setIsApproving] = useState(false);

  const [nextStatus, setNextStatus] = useState("in_progress");
  const [progressNote, setProgressNote] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [resolutionNote, setResolutionNote] = useState("");
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [evidenceError, setEvidenceError] = useState("");
  const [isResolving, setIsResolving] = useState(false);

  const [reopenReason, setReopenReason] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const loadIncidentData = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError("");
    try {
      const [incData, timelineData] = await Promise.all([
        incidentService.getIncidentById(id),
        incidentService.getIncidentTimeline(id),
      ]);
      setIncident(incData);
      setTimeline(timelineData.events || []);
      setSelectedCategory(
        incData.isAiApproved
          ? incData.category
          : incData.aiRecommendation?.recommendedCategory || incData.category
      );
      setSelectedPriority(
        incData.isAiApproved
          ? incData.priority
          : incData.aiRecommendation.recommendedPriority
      );
      setSelectedDepartment(
        incData.isAiApproved
          ? incData.department
          : incData.aiRecommendation.recommendedDepartment
      );
      if (
        incData.status === "pending_review" ||
        incData.status === "in_progress" ||
        incData.status === "resolved"
      ) {
        setNextStatus(incData.status);
      }
      if (incData.resolutionNote) {
        setResolutionNote(incData.resolutionNote);
      }
    } catch (err) {
      setError(toApiError(err).message);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadIncidentData();
  }, [loadIncidentData]);

  async function handleApproveOrModify(event) {
    event.preventDefault();
    if (!incident) return;
    setActionError("");
    setActionMessage("");

    const recCategory =
      incident.aiRecommendation?.recommendedCategory || incident.category;
    const isModified =
      selectedCategory !== recCategory ||
      selectedPriority !== incident.aiRecommendation.recommendedPriority ||
      selectedDepartment !== incident.aiRecommendation.recommendedDepartment;

    if (isModified && !overrideReason.trim()) {
      setActionError(
        "Provide an override reason when modifying AI recommendations."
      );
      return;
    }

    setIsApproving(true);
    try {
      const updated = await adminService.approveIncident(incident.id, {
        category: selectedCategory,
        priority: selectedPriority,
        department: selectedDepartment,
        overrideReason: isModified ? overrideReason.trim() : undefined,
      });
      setIncident(updated);
      setTimeline(updated.timeline || timeline);
      setActionMessage("Incident category, priority, and department saved.");
      setToastMessage("Incident triage approved.");
      setOverrideReason("");
    } catch (err) {
      setActionError(toApiError(err).message);
    } finally {
      setIsApproving(false);
    }
  }

  async function handleStatusUpdate(event) {
    event.preventDefault();
    if (!incident) return;
    setActionError("");
    setActionMessage("");
    setIsUpdatingStatus(true);
    try {
      const updated = await incidentService.updateIncidentStatus(incident.id, {
        status: nextStatus,
        progressNote: progressNote.trim() || undefined,
      });
      setIncident(updated);
      setTimeline(updated.timeline || timeline);
      setProgressNote("");
      setActionMessage("Incident status and progress note updated.");
      setToastMessage("Progress updated.");
    } catch (err) {
      setActionError(toApiError(err).message);
    } finally {
      setIsUpdatingStatus(false);
    }
  }

  function handleEvidenceChange(event) {
    const file = event.target.files?.[0] || null;
    setEvidenceError("");

    if (!file) {
      setEvidenceFile(null);
      return;
    }

    if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type)) {
      setEvidenceError(
        "Only JPEG, PNG, WebP images or PDF files are allowed."
      );
      setEvidenceFile(null);
      event.target.value = "";
      return;
    }

    if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
      setEvidenceError("Evidence file must be 5 MB or less.");
      setEvidenceFile(null);
      event.target.value = "";
      return;
    }

    setEvidenceFile(file);
  }

  async function handleResolveIncident(event) {
    event.preventDefault();
    if (!incident) return;
    setActionError("");
    setActionMessage("");

    if (!resolutionNote.trim()) {
      setActionError("Enter a resolution description before marking resolved.");
      return;
    }

    setIsResolving(true);
    try {
      const updated = await incidentService.resolveIncident(incident.id, {
        resolutionNote: resolutionNote.trim(),
        evidence: evidenceFile || undefined,
      });
      setIncident(updated);
      setTimeline(updated.timeline || timeline);
      setEvidenceFile(null);
      setActionMessage("Resolution and evidence recorded.");
      setToastMessage("Incident marked resolved.");
    } catch (err) {
      setActionError(toApiError(err).message);
    } finally {
      setIsResolving(false);
    }
  }

  async function handleVerify() {
    if (!incident) return;
    setActionError("");
    setActionMessage("");
    setIsVerifying(true);
    try {
      const updated = await incidentService.verifyIncident(incident.id);
      setIncident(updated);
      setTimeline(updated.timeline || timeline);
      setActionMessage("Incident verified and closed.");
      setToastMessage("Incident verified.");
    } catch (err) {
      setActionError(toApiError(err).message);
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleReopen() {
    if (!incident || !reopenReason.trim()) {
      setActionError("Enter a reason before reopening the incident.");
      return;
    }
    setActionError("");
    setActionMessage("");
    setIsVerifying(true);
    try {
      const updated = await incidentService.reopenIncident(incident.id, {
        reason: reopenReason.trim(),
      });
      setIncident(updated);
      setTimeline(updated.timeline || timeline);
      setReopenReason("");
      setActionMessage("Incident reopened.");
      setToastMessage("Incident reopened.");
    } catch (err) {
      setActionError(toApiError(err).message);
    } finally {
      setIsVerifying(false);
    }
  }

  const linkedComplaintColumns = [
    {
      key: "id",
      header: "Complaint ID",
      render: (row) => <span className="font-mono text-xs">{row.id}</span>,
    },
    {
      key: "title",
      header: "Summary",
      render: (row) => <span className="font-medium">{row.title}</span>,
    },
    {
      key: "studentName",
      header: "Student",
      render: (row) => <span>{row.studentName}</span>,
    },
    {
      key: "location",
      header: "Location",
      render: (row) => (
        <span className="text-[var(--text-secondary)]">{row.location}</span>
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
    <RoleLayout pageTitle="Incident Management">
      <Breadcrumbs
        items={[
          { label: "Incident Management", to: ROUTES.ADMIN_INCIDENTS },
          { label: id || "Detail" },
        ]}
      />

      {isLoading ? (
        <LoadingSkeleton variant="detail" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadIncidentData} />
      ) : incident ? (
        <div className="space-y-6">
          {actionMessage && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-[var(--radius-control)] border border-[var(--success-200)] bg-[var(--success-50)] p-3 text-sm text-[var(--success-800)]"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[var(--success-700)]"
                aria-hidden="true"
              />
              <span>{actionMessage}</span>
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[var(--radius-control)] border border-[var(--danger-200)] bg-[var(--danger-50)] p-3 text-sm text-[var(--danger-800)]"
            >
              <AlertCircle
                className="h-4 w-4 shrink-0 text-[var(--danger-600)]"
                aria-hidden="true"
              />
              <span>{actionError}</span>
            </div>
          )}

          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs text-[var(--text-muted)]">
                    Shared Incident {incident.id}
                  </p>
                  <h1 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">
                    {incident.title}
                  </h1>
                  <CardDescription>
                    {incident.category} | {incident.location}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={getPriorityTone(incident.priority)}>
                    Priority: {formatPriorityLabel(incident.priority)}
                  </Badge>
                  <Badge tone={getStatusTone(incident.status)}>
                    {formatStatusLabel(incident.status)}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 text-sm sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Users
                    className="h-4 w-4 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="tabular-nums">
                      {incident.affectedUsersCount}
                    </strong>{" "}
                    affected students
                  </span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">Department: </span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {incident.department}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)]">
                    Last Updated:{" "}
                  </span>
                  <span className="text-[var(--gray-700)]">
                    {formatDateTime(incident.updatedAt)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <CardTitle>
                        {incident.isAiApproved
                          ? "Approved Triage & AI Recommendation"
                          : "AI Recommendation (Pending Review)"}
                      </CardTitle>
                      <CardDescription>
                        Review the AI summary, category, priority reasoning, and
                        department routing.
                      </CardDescription>
                    </div>
                    <Badge tone={incident.isAiApproved ? "success" : "warning"}>
                      {incident.isAiApproved ? "Approved" : "Pending Approval"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div>
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      AI Summary
                    </p>
                    <p className="mt-1 text-[var(--gray-800)]">
                      {incident.aiRecommendation.summary}
                    </p>
                  </div>

                  <div className="grid gap-4 rounded-[var(--radius-control)] border border-[var(--border-default)] bg-[var(--gray-50)] p-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        Detected Category
                      </p>
                      <p className="mt-1 font-medium text-[var(--text-primary)]">
                        {incident.aiRecommendation.recommendedCategory ||
                          incident.category}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        Recommended Priority
                      </p>
                      <div className="mt-1">
                        <Badge
                          tone={getPriorityTone(
                            incident.aiRecommendation.recommendedPriority
                          )}
                        >
                          {formatPriorityLabel(
                            incident.aiRecommendation.recommendedPriority
                          )}
                        </Badge>
                      </div>
                      <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                        {incident.aiRecommendation.priorityReason}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        Recommended Department
                      </p>
                      <p className="mt-1 font-medium text-[var(--text-primary)]">
                        {incident.aiRecommendation.recommendedDepartment}
                      </p>
                      <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                        {incident.aiRecommendation.departmentReason}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)]">
                    Duplicate cluster count:{" "}
                    <strong className="tabular-nums">
                      {incident.aiRecommendation.duplicateGroupCount}
                    </strong>{" "}
                    related report(s).
                  </p>

                  <form
                    onSubmit={handleApproveOrModify}
                    className="space-y-3 border-t border-[var(--border-default)] pt-4"
                  >
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                      Approve or Modify Categorisation &amp; Routing
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <FormField id="approve-category" label="Category">
                        <select
                          id="approve-category"
                          value={selectedCategory}
                          onChange={(e) => setSelectedCategory(e.target.value)}
                          className={inputBaseClassName}
                        >
                          {CAMPUS_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </FormField>

                      <FormField id="approve-priority" label="Priority">
                        <select
                          id="approve-priority"
                          value={selectedPriority}
                          onChange={(e) => setSelectedPriority(e.target.value)}
                          className={inputBaseClassName}
                        >
                          {PRIORITIES.map((p) => (
                            <option key={p} value={p}>
                              {formatPriorityLabel(p)}
                            </option>
                          ))}
                        </select>
                      </FormField>

                      <FormField id="approve-dept" label="Department">
                        <select
                          id="approve-dept"
                          value={selectedDepartment}
                          onChange={(e) =>
                            setSelectedDepartment(e.target.value)
                          }
                          className={inputBaseClassName}
                        >
                          {DEPARTMENTS.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept}
                            </option>
                          ))}
                        </select>
                      </FormField>
                    </div>

                    <FormField
                      id="override-reason"
                      label="Override reason (required if modified)"
                    >
                      <input
                        id="override-reason"
                        type="text"
                        value={overrideReason}
                        onChange={(e) => setOverrideReason(e.target.value)}
                        placeholder="Explain why category, priority, or department differs from AI recommendation"
                        className={inputBaseClassName}
                      />
                    </FormField>

                    <Button type="submit" isLoading={isApproving}>
                      {incident.isAiApproved
                        ? "Update Approved Routing"
                        : "Approve Recommendation"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>
                    Linked Student Complaints (
                    {incident.linkedComplaints.length})
                  </CardTitle>
                  <CardDescription>
                    Original student reports grouped into this incident.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table
                    columns={linkedComplaintColumns}
                    data={incident.linkedComplaints}
                    keyExtractor={(row) => row.id}
                    emptyMessage="No linked complaints."
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Admin Notes &amp; Resolution Evidence</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  {incident.adminNotes && incident.adminNotes.length > 0 ? (
                    <ul className="space-y-2">
                      {incident.adminNotes.map((entry) => (
                        <li
                          key={entry.id}
                          className="rounded-[var(--radius-control)] border border-[var(--border-default)] bg-[var(--gray-50)] p-3"
                        >
                          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                            <span className="font-medium text-[var(--text-primary)]">
                              {entry.author}
                            </span>
                            <span>{formatDateTime(entry.timestamp)}</span>
                          </div>
                          <p className="mt-1 text-[var(--gray-800)]">
                            {entry.note}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[var(--text-muted)]">
                      No progress notes logged yet.
                    </p>
                  )}

                  {incident.resolutionNote && (
                    <div className="rounded-[var(--radius-control)] border border-[var(--success-200)] bg-[var(--success-50)] p-3">
                      <p className="text-xs font-semibold text-[var(--success-800)]">
                        Resolution Summary
                      </p>
                      <p className="mt-1 text-[var(--success-800)]">
                        {incident.resolutionNote}
                      </p>
                    </div>
                  )}

                  {incident.evidenceFileNames &&
                    incident.evidenceFileNames.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-[var(--text-muted)]">
                          Uploaded Evidence
                        </p>
                        <ul className="mt-1.5 space-y-1">
                          {incident.evidenceFileNames.map((fileName, idx) => (
                            <li
                              key={`${fileName}-${idx}`}
                              className="flex items-center gap-2 text-sm text-[var(--gray-700)]"
                            >
                              <Paperclip
                                className="h-4 w-4 text-[var(--gray-400)]"
                                aria-hidden="true"
                              />
                              <span>{fileName}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Manage Progress</CardTitle>
                  <CardDescription>
                    Update incident status and coordinate resolution directly.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleStatusUpdate} className="space-y-3">
                    <FormField id="incident-status" label="Incident status">
                      <select
                        id="incident-status"
                        value={nextStatus}
                        onChange={(e) => setNextStatus(e.target.value)}
                        className={inputBaseClassName}
                      >
                        {ADMIN_INCIDENT_STATUSES.map((st) => (
                          <option key={st.value} value={st.value}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </FormField>
                    <FormField
                      id="admin-progress-note"
                      label="Progress note (optional)"
                    >
                      <textarea
                        id="admin-progress-note"
                        rows={3}
                        value={progressNote}
                        onChange={(e) => setProgressNote(e.target.value)}
                        placeholder="Record coordination with department, parts ordered, or inspection findings..."
                        className={textareaBaseClassName}
                      />
                    </FormField>
                    <Button
                      type="submit"
                      variant="secondary"
                      isLoading={isUpdatingStatus}
                      className="w-full"
                    >
                      Save Status Update
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Record Resolution &amp; Evidence</CardTitle>
                  <CardDescription>
                    Mark the incident resolved and attach supporting proof.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleResolveIncident} className="space-y-3">
                    <FormField
                      id="resolution-note"
                      label="Resolution description"
                      required
                    >
                      <textarea
                        id="resolution-note"
                        rows={3}
                        value={resolutionNote}
                        onChange={(e) => setResolutionNote(e.target.value)}
                        placeholder="Describe the completed fix..."
                        className={textareaBaseClassName}
                        required
                      />
                    </FormField>
                    <FormField
                      id="resolution-evidence"
                      label="Supporting evidence (optional)"
                      error={evidenceError}
                      helperText="Accepted: JPG, PNG, WebP, or PDF up to 5 MB."
                    >
                      <input
                        id="resolution-evidence"
                        type="file"
                        accept={ALLOWED_ATTACHMENT_TYPES.join(",")}
                        onChange={handleEvidenceChange}
                        className="block w-full text-sm text-[var(--gray-700)] file:mr-3 file:h-9 file:rounded-[var(--radius-control)] file:border file:border-[var(--border-strong)] file:bg-[var(--gray-50)] file:px-3 file:text-xs file:font-medium file:text-[var(--text-primary)] hover:file:bg-[var(--gray-100)]"
                      />
                    </FormField>
                    <Button
                      type="submit"
                      isLoading={isResolving}
                      className="w-full"
                    >
                      Mark Incident Resolved
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Verification &amp; Reopen</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {incident.status !== "verified" && (
                    <Button
                      onClick={handleVerify}
                      isLoading={isVerifying}
                      className="w-full"
                    >
                      Verify &amp; Close Incident
                    </Button>
                  )}
                  <div className="space-y-2 border-t border-[var(--border-default)] pt-3">
                    <FormField id="reopen-reason" label="Reopen reason">
                      <input
                        id="reopen-reason"
                        type="text"
                        value={reopenReason}
                        onChange={(e) => setReopenReason(e.target.value)}
                        placeholder="Issue still occurs..."
                        className={inputBaseClassName}
                      />
                    </FormField>
                    <Button
                      variant="danger"
                      onClick={handleReopen}
                      isLoading={isVerifying}
                      className="w-full"
                    >
                      Reopen Incident
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Progress History</CardTitle>
                </CardHeader>
                <CardContent>
                  <StatusTimeline events={timeline} />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      ) : null}

      <Toast message={toastMessage} onDismiss={() => setToastMessage("")} />
    </RoleLayout>
  );
}
