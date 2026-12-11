import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Button } from "@/components/common/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/common/Card";
import {
  FormField,
  inputBaseClassName,
  textareaBaseClassName,
} from "@/components/common/FormField";
import { RoleLayout } from "@/components/layout/RoleLayout";
import {
  ALLOWED_ATTACHMENT_TYPES,
  CAMPUS_CATEGORIES,
  MAX_ATTACHMENT_SIZE_BYTES,
} from "@/constants/domain";
import { ROUTES } from "@/constants/routes";
import { toApiError } from "@/services/apiClient";
import { complaintService } from "@/services/complaintService";

export function NewComplaintPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CAMPUS_CATEGORIES[0]);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [attachment, setAttachment] = useState(null);

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdComplaintId, setCreatedComplaintId] = useState("");

  function handleFileChange(event) {
    const file = event.target.files?.[0] || null;
    setFieldErrors((prev) => ({ ...prev, attachment: undefined }));

    if (!file) {
      setAttachment(null);
      return;
    }

    if (!ALLOWED_ATTACHMENT_TYPES.includes(file.type)) {
      setFieldErrors((prev) => ({
        ...prev,
        attachment: "Only JPEG, PNG, WebP images or PDF files are allowed.",
      }));
      setAttachment(null);
      event.target.value = "";
      return;
    }

    if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        attachment: "File size must be 5 MB or less.",
      }));
      setAttachment(null);
      event.target.value = "";
      return;
    }

    setAttachment(file);
  }

  function validate() {
    const errors = {};
    if (!title.trim() || title.trim().length < 5) {
      errors.title = "Enter a concise summary (at least 5 characters).";
    }
    if (!location.trim()) {
      errors.location = "Specify building, floor, or room number.";
    }
    if (!description.trim() || description.trim().length < 15) {
      errors.description = "Provide at least 15 characters describing the issue.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const { complaint } = await complaintService.createComplaint({
        title: title.trim(),
        category,
        location: location.trim(),
        description: description.trim(),
        attachment: attachment || undefined,
      });
      setCreatedComplaintId(complaint.id);
      setTimeout(() => {
        navigate(`/student/complaints/${complaint.id}`, { replace: true });
      }, 1200);
    } catch (err) {
      setSubmitError(toApiError(err).message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <RoleLayout pageTitle="New Complaint" narrow>
      <Breadcrumbs
        items={[
          { label: "My Complaints", to: ROUTES.STUDENT_DASHBOARD },
          { label: "New Complaint" },
        ]}
      />

      <Card>
        <CardHeader>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">
            Submit Campus Complaint
          </h1>
          <CardDescription>
            Describe one specific issue. Automated triage will summarize it,
            check for duplicates, and recommend routing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {createdComplaintId ? (
            <div
              role="status"
              className="space-y-3 rounded-[var(--radius-control)] border border-[var(--success-200)] bg-[var(--success-50)] p-4"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--success-700)]"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-sm font-semibold text-[var(--success-800)]">
                    Complaint submitted
                  </h2>
                  <p className="mt-1 text-sm text-[var(--success-800)]">
                    Reference ID:{" "}
                    <span className="font-mono font-semibold">
                      {createdComplaintId}
                    </span>
                    . Redirecting to complaint details...
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() =>
                  navigate(`/student/complaints/${createdComplaintId}`)
                }
              >
                View complaint now
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-[var(--radius-control)] border border-[var(--danger-200)] bg-[var(--danger-50)] p-3 text-sm text-[var(--danger-800)]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger-600)]"
                    aria-hidden="true"
                  />
                  <span>{submitError}</span>
                </div>
              )}

              <FormField
                id="complaint-title"
                label="Issue title"
                error={fieldErrors.title}
                required
              >
                <input
                  id="complaint-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., No Wi-Fi connectivity in Hostel Block B 3rd floor"
                  className={inputBaseClassName}
                  required
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="complaint-category" label="Category" required>
                  <select
                    id="complaint-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={inputBaseClassName}
                  >
                    {CAMPUS_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField
                  id="complaint-location"
                  label="Location"
                  error={fieldErrors.location}
                  required
                >
                  <input
                    id="complaint-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Academic Block A, Room 204"
                    className={inputBaseClassName}
                    required
                  />
                </FormField>
              </div>

              <FormField
                id="complaint-description"
                label="Description"
                error={fieldErrors.description}
                helperText="Include when the issue started and how many people or rooms are affected."
                required
              >
                <textarea
                  id="complaint-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what happened and any observable symptoms..."
                  className={textareaBaseClassName}
                  required
                />
              </FormField>

              <FormField
                id="complaint-attachment"
                label="Attachment (optional)"
                error={fieldErrors.attachment}
                helperText="Accepted: JPG, PNG, WebP, or PDF up to 5 MB."
              >
                <input
                  id="complaint-attachment"
                  type="file"
                  accept={ALLOWED_ATTACHMENT_TYPES.join(",")}
                  onChange={handleFileChange}
                  className="block w-full text-sm text-[var(--gray-700)] file:mr-3 file:h-9 file:rounded-[var(--radius-control)] file:border file:border-[var(--border-strong)] file:bg-[var(--gray-50)] file:px-3 file:text-xs file:font-medium file:text-[var(--text-primary)] hover:file:bg-[var(--gray-100)]"
                />
              </FormField>

              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  variant="secondary"
                  onClick={() => navigate(ROUTES.STUDENT_DASHBOARD)}
                >
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting}>
                  Submit complaint
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </RoleLayout>
  );
}
