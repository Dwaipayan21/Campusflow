import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Cpu, GitMerge, Paperclip } from "lucide-react";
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
import { FormField, inputBaseClassName } from "@/components/common/FormField";
import { ErrorState, LoadingSkeleton } from "@/components/common/StateFeedback";
import { StatusTimeline } from "@/components/common/StatusTimeline";
import { Toast } from "@/components/common/Toast";
import { RoleLayout } from "@/components/layout/RoleLayout";
import { ROUTES } from "@/constants/routes";
import { toApiError } from "@/services/apiClient";
import { complaintService } from "@/services/complaintService";
import { incidentService } from "@/services/incidentService";
import {
  formatDateTime,
  formatPriorityLabel,
  formatStatusLabel,
  getPriorityTone,
  getStatusTone,
} from "@/utils/format";

export function ComplaintDetailPage() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [linkedIncident, setLinkedIncident] = useState(null);
  const [reopenReason, setReopenReason] = useState("");
  const [verifyFeedback, setVerifyFeedback] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadComplaint = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError("");
    try {
      const data = await complaintService.getComplaintById(id);
      setComplaint(data);
      if (data.incidentId) {
        try {
          const inc = await incidentService.getIncidentById(data.incidentId);
          setLinkedIncident(inc);
        } catch {
          setLinkedIncident(null);
        }
      } else {
        setLinkedIncident(null);
      }
    } catch (err) {
      setError(toApiError(err).message);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  async function handleVerifyIncident() {
    if (!linkedIncident) return;
    setIsVerifying(true);
    setVerifyFeedback("");
    try {
      const updated = await incidentService.verifyIncident(linkedIncident.id);
      setLinkedIncident(updated);
      setVerifyFeedback("Resolution verified.");
      setToastMessage("Incident resolution verified.");
    } catch (err) {
      setVerifyFeedback(toApiError(err).message);
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleReopenIncident() {
    if (!linkedIncident || !reopenReason.trim()) return;
    setIsVerifying(true);
    setVerifyFeedback("");
    try {
      const updated = await incidentService.reopenIncident(linkedIncident.id, {
        reason: reopenReason.trim(),
      });
      setLinkedIncident(updated);
      setReopenReason("");
      setVerifyFeedback("Incident reopened.");
      setToastMessage("Incident reopened.");
    } catch (err) {
      setVerifyFeedback(toApiError(err).message);
    } finally {
      setIsVerifying(false);
    }
  }

  useEffect(() => {
    loadComplaint();
  }, [loadComplaint]);

  return (
    <RoleLayout pageTitle="Complaint Details">
      <Breadcrumbs
        items={[
          { label: "My Complaints", to: ROUTES.STUDENT_DASHBOARD },
          { label: id || "Detail" },
        ]}
      />

      {isLoading ? (
        <LoadingSkeleton variant="detail" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadComplaint} />
      ) : complaint ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-[var(--text-muted)]">
                      Complaint {complaint.id}
                    </p>
                    <h1 className="mt-1 text-xl font-semibold text-[var(--text-primary)]">
                      {complaint.title}
                    </h1>
                  </div>
                  <Badge tone={getStatusTone(complaint.status)}>
                    {formatStatusLabel(complaint.status)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-medium text-[var(--text-muted)]">
                      Category
                    </dt>
                    <dd className="mt-0.5 text-[var(--text-primary)]">
                      {complaint.category}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[var(--text-muted)]">
                      Location
                    </dt>
                    <dd className="mt-0.5 text-[var(--text-primary)]">
                      {complaint.location}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[var(--text-muted)]">
                      Submitted
                    </dt>
                    <dd className="mt-0.5 text-[var(--gray-700)]">
                      {formatDateTime(complaint.createdAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-[var(--text-muted)]">
                      Last Updated
                    </dt>
                    <dd className="mt-0.5 text-[var(--gray-700)]">
                      {formatDateTime(complaint.updatedAt)}
                    </dd>
                  </div>
                </dl>

                <div>
                  <h2 className="text-xs font-medium text-[var(--text-muted)]">
                    Description
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--gray-800)]">
                    {complaint.description}
                  </p>
                </div>

                {complaint.attachments && complaint.attachments.length > 0 && (
                  <div>
                    <h2 className="text-xs font-medium text-[var(--text-muted)]">
                      Attachments
                    </h2>
                    <ul className="mt-1.5 space-y-1">
                      {complaint.attachments.map((file) => (
                        <li
                          key={file.id}
                          className="flex items-center gap-2 text-sm text-[var(--gray-700)]"
                        >
                          <Paperclip
                            className="h-4 w-4 text-[var(--gray-400)]"
                            aria-hidden="true"
                          />
                          <span>{file.fileName}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            {complaint.status === "ai_processing" &&
              !complaint.aiRecommendation && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--warning-200)] bg-[var(--warning-50)] p-4 text-sm text-[var(--warning-800)]"
                >
                  <Cpu
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--warning-700)]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">
                      Automated triage in progress
                    </p>
                    <p className="mt-0.5">
                      Your complaint is being summarized and checked against
                      existing campus incidents. Refresh shortly for AI
                      recommendations.
                    </p>
                  </div>
                </div>
              )}

            {complaint.aiRecommendation && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <CardTitle>AI Recommendation</CardTitle>
                      <CardDescription>
                        Advisory triage output pending or following admin
                        review.
                      </CardDescription>
                    </div>
                    <Badge tone="info">Recommendation</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      Summary
                    </p>
                    <p className="mt-0.5 text-[var(--gray-800)]">
                      {complaint.aiRecommendation.summary}
                    </p>
                  </div>
                  <div className="grid gap-3 rounded-[var(--radius-control)] border border-[var(--border-default)] bg-[var(--gray-50)] p-3.5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        Recommended Priority
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge
                          tone={getPriorityTone(
                            complaint.aiRecommendation.recommendedPriority
                          )}
                        >
                          {formatPriorityLabel(
                            complaint.aiRecommendation.recommendedPriority
                          )}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {complaint.aiRecommendation.priorityReason}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[var(--text-muted)]">
                        Recommended Department
                      </p>
                      <p className="mt-1 font-medium text-[var(--text-primary)]">
                        {complaint.aiRecommendation.recommendedDepartment}
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {complaint.aiRecommendation.departmentReason}
                      </p>
                    </div>
                  </div>
                  {complaint.aiRecommendation.duplicateCandidateIncidentId && (
                    <div className="rounded-[var(--radius-control)] border border-[var(--border-default)] bg-[var(--gray-50)] p-3 text-xs text-[var(--gray-700)]">
                      Duplicate check matched shared incident{" "}
                      <span className="font-mono font-semibold">
                        {
                          complaint.aiRecommendation
                            .duplicateCandidateIncidentId
                        }
                      </span>
                      {typeof complaint.aiRecommendation.duplicateConfidence ===
                        "number" && (
                        <span>
                          {" "}
                          (
                          {Math.round(
                            complaint.aiRecommendation.duplicateConfidence * 100
                          )}
                          % confidence)
                        </span>
                      )}
                      .
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Linked Incident</CardTitle>
                <CardDescription>
                  Shared operational ticket grouping related student reports.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {complaint.incidentId ? (
                  <div className="space-y-3 text-sm">
                    <div className="flex items-start gap-2.5">
                      <GitMerge
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-700)]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono font-semibold text-[var(--text-primary)]">
                          {complaint.incidentId}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          Your complaint is tracked under this shared campus
                          incident.
                        </p>
                      </div>
                    </div>
                    {linkedIncident && (
                      <div className="space-y-2 border-t border-[var(--border-default)] pt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-[var(--text-muted)]">
                            Incident status
                          </span>
                          <Badge tone={getStatusTone(linkedIncident.status)}>
                            {formatStatusLabel(linkedIncident.status)}
                          </Badge>
                        </div>
                        {linkedIncident.resolutionNote && (
                          <div className="rounded-[var(--radius-control)] border border-[var(--border-default)] bg-[var(--gray-50)] p-2.5 text-xs text-[var(--gray-800)]">
                            <p className="font-semibold text-[var(--text-primary)]">
                              Resolution note
                            </p>
                            <p className="mt-0.5">
                              {linkedIncident.resolutionNote}
                            </p>
                          </div>
                        )}
                        {linkedIncident.evidenceFileNames &&
                          linkedIncident.evidenceFileNames.length > 0 && (
                            <p className="text-xs text-[var(--text-secondary)]">
                              Evidence:{" "}
                              {linkedIncident.evidenceFileNames.join(", ")}
                            </p>
                          )}
                        {(linkedIncident.status === "completed" ||
                          linkedIncident.status === "resolved") && (
                          <div className="space-y-2 pt-2">
                            <Button
                              size="sm"
                              className="w-full"
                              onClick={handleVerifyIncident}
                              isLoading={isVerifying}
                            >
                              Verify Resolution
                            </Button>
                            <FormField
                              id="student-reopen-reason"
                              label="Or reopen with reason"
                            >
                              <input
                                id="student-reopen-reason"
                                type="text"
                                value={reopenReason}
                                onChange={(e) =>
                                  setReopenReason(e.target.value)
                                }
                                placeholder="Issue still persists..."
                                className={inputBaseClassName}
                              />
                            </FormField>
                            <Button
                              size="sm"
                              variant="danger"
                              className="w-full"
                              onClick={handleReopenIncident}
                              isLoading={isVerifying}
                              disabled={!reopenReason.trim()}
                            >
                              Reopen Incident
                            </Button>
                          </div>
                        )}
                        {verifyFeedback && (
                          <p className="text-xs text-[var(--gray-700)]">
                            {verifyFeedback}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-secondary)]">
                    Not linked to a shared incident yet.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <StatusTimeline events={complaint.timeline} />
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}

      <Toast message={toastMessage} onDismiss={() => setToastMessage("")} />
    </RoleLayout>
  );
}
