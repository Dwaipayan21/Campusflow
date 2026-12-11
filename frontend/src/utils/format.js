export function formatDateTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatPriorityLabel(priority) {
  switch (priority) {
    case "critical":
      return "Critical";
    case "high":
      return "High";
    case "medium":
      return "Medium";
    case "low":
    default:
      return "Low";
  }
}

export function getPriorityTone(priority) {
  switch (priority) {
    case "critical":
    case "high":
      return "danger";
    case "medium":
      return "info";
    case "low":
    default:
      return "neutral";
  }
}

export function formatStatusLabel(status) {
  switch (status) {
    case "submitted":
      return "Submitted";
    case "ai_processing":
      return "Processing";
    case "ai_reviewed":
    case "pending_review":
    case "pending":
      return "Pending Approval";
    case "linked_to_incident":
    case "assigned":
    case "accepted":
    case "approved":
      return "Assigned";
    case "in_progress":
      return "In Progress";
    case "completed":
      return "Awaiting Verification";
    case "resolved":
    case "verified":
      return "Resolved";
    case "reopened":
      return "Reopened";
    case "rejected":
      return "Rejected";
    default:
      return status || "";
  }
}

export function getStatusTone(status) {
  switch (status) {
    case "verified":
    case "resolved":
      return "success";
    case "reopened":
    case "rejected":
      return "danger";
    case "ai_processing":
    case "ai_reviewed":
    case "pending_review":
    case "pending":
    case "completed":
      return "warning";
    case "in_progress":
    case "assigned":
    case "accepted":
    case "approved":
    case "linked_to_incident":
      return "info";
    case "submitted":
    default:
      return "neutral";
  }
}
