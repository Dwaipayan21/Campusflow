export const CAMPUS_CATEGORIES = [
  "Wi-Fi & Network",
  "Water Supply",
  "Electricity & Power",
  "Sanitation",
  "Classroom Equipment",
  "Hostel Maintenance",
  "Safety & Access",
  "Other",
];

export const PRIORITIES = ["low", "medium", "high", "critical"];

export const DEPARTMENTS = [
  "IT Department",
  "Electrical Department",
  "Plumbing Department",
  "Housekeeping Department",
  "Maintenance Department",
  "Campus Security",
];

export const ADMIN_INCIDENT_STATUSES = [
  { value: "pending_review", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
];

export const MAX_ATTACHMENT_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_ATTACHMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];
