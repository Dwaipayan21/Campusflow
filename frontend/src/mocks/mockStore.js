const now = Date.now();
const minsAgo = (m) => new Date(now - m * 60 * 1000).toISOString();

export const MOCK_USERS = [
  {
    id: "usr-student-1",
    name: "Aarav Sharma",
    email: "student@campusflow.edu",
    role: "student",
    createdAt: minsAgo(10000),
  },
  {
    id: "usr-admin-1",
    name: "Meera Nair",
    email: "admin@campusflow.edu",
    role: "admin",
    createdAt: minsAgo(20000),
  },
];

export const mockDb = {
  currentUserId: "usr-student-1",
  complaints: [
    {
      id: "CMP-1041",
      title: "No Wi-Fi connectivity in Hostel Block B 3rd floor",
      description:
        "Eduroam and CampusNet SSIDs drop every 5 minutes in rooms 301 to 318 since 8:00 AM.",
      category: "Wi-Fi & Network",
      location: "Hostel Block B, 3rd Floor",
      status: "linked_to_incident",
      studentId: "usr-student-1",
      studentName: "Aarav Sharma",
      incidentId: "INC-204",
      attachments: [],
      aiRecommendation: {
        summary:
          "Repeated Wi-Fi dropouts affecting Hostel Block B 3rd floor rooms 301-318.",
        extractedLocation: "Hostel Block B, 3rd Floor",
        extractedCategory: "Wi-Fi & Network",
        recommendedPriority: "high",
        priorityReason:
          "Affects multiple student rooms during academic hours and blocks online coursework.",
        recommendedDepartment: "IT Department",
        departmentReason:
          "Access point and switch uplink diagnostics fall under campus network operations.",
        duplicateCandidateIncidentId: "INC-204",
        duplicateConfidence: 0.91,
        processedAt: minsAgo(110),
      },
      timeline: [
        {
          id: "evt-1",
          timestamp: minsAgo(120),
          actorName: "Aarav Sharma",
          actorRole: "student",
          action: "Complaint submitted",
          detail: "Initial report logged for Hostel Block B, 3rd Floor.",
        },
        {
          id: "evt-2",
          timestamp: minsAgo(110),
          actorName: "Triage Workflow",
          actorRole: "system",
          action: "AI recommendation generated",
          detail: "Matched with active incident INC-204 (confidence 91%).",
        },
        {
          id: "evt-3",
          timestamp: minsAgo(95),
          actorName: "Meera Nair",
          actorRole: "admin",
          action: "Linked to Incident INC-204",
          detail: "Approved high priority and routed to IT Department.",
        },
      ],
      createdAt: minsAgo(120),
      updatedAt: minsAgo(95),
    },
    {
      id: "CMP-1042",
      title: "Leaking tap in Lecture Hall 2 washroom",
      description:
        "Main sink tap in the ground floor washroom near LH-2 does not shut off completely.",
      category: "Water Supply",
      location: "Academic Block A, Ground Floor Washroom",
      status: "ai_processing",
      studentId: "usr-student-1",
      studentName: "Aarav Sharma",
      attachments: [],
      timeline: [
        {
          id: "evt-4",
          timestamp: minsAgo(12),
          actorName: "Aarav Sharma",
          actorRole: "student",
          action: "Complaint submitted",
          detail: "Report queued for automated summary and routing.",
        },
      ],
      createdAt: minsAgo(12),
      updatedAt: minsAgo(12),
    },
  ],
  incidents: [
    {
      id: "INC-204",
      title: "Hostel Block B 3rd Floor Wi-Fi Access Point Failure",
      category: "Wi-Fi & Network",
      location: "Hostel Block B, 3rd Floor",
      status: "in_progress",
      priority: "high",
      department: "IT Department",
      affectedUsersCount: 14,
      linkedComplaints: [
        {
          id: "CMP-1041",
          title: "No Wi-Fi connectivity in Hostel Block B 3rd floor",
          studentName: "Aarav Sharma",
          location: "Hostel Block B, 3rd Floor",
          createdAt: minsAgo(120),
        },
        {
          id: "CMP-1039",
          title: "Frequent Wi-Fi disconnects in B-308",
          studentName: "Neha Kulkarni",
          location: "Hostel Block B, Room 308",
          createdAt: minsAgo(150),
        },
      ],
      aiRecommendation: {
        summary:
          "Cluster of 14 reports indicating an unstable PoE switch or access point on Hostel Block B 3rd floor.",
        recommendedCategory: "Wi-Fi & Network",
        recommendedPriority: "high",
        priorityReason:
          "14 students affected in residential wing with continuous packet loss.",
        recommendedDepartment: "IT Department",
        departmentReason:
          "Requires physical inspection of floor distribution switch and AP-B3.",
        duplicateGroupCount: 14,
        generatedAt: minsAgo(105),
      },
      isAiApproved: true,
      adminNotes: [
        {
          id: "note-1",
          timestamp: minsAgo(45),
          author: "Meera Nair",
          note: "Coordinated with IT Department to inspect PoE switch port 7 and stage replacement AP-B3.",
        },
      ],
      resolutionNote: "",
      evidenceFileNames: [],
      timeline: [
        {
          id: "inc-evt-1",
          timestamp: minsAgo(150),
          actorName: "Triage Workflow",
          actorRole: "system",
          action: "Incident created from clustered complaints",
          detail: "2 linked complaint(s), 14 affected users.",
        },
        {
          id: "inc-evt-2",
          timestamp: minsAgo(95),
          actorName: "Meera Nair",
          actorRole: "admin",
          action: "Approved AI triage recommendation",
          detail: "Priority: High, Department: IT Department.",
        },
        {
          id: "inc-evt-3",
          timestamp: minsAgo(45),
          actorName: "Meera Nair",
          actorRole: "admin",
          action: "Status updated to In Progress",
          detail:
            "Coordinated with IT Department to inspect PoE switch port 7 and stage replacement AP-B3.",
        },
      ],
      createdAt: minsAgo(150),
      updatedAt: minsAgo(45),
    },
    {
      id: "INC-205",
      title: "Power fluctuation in Central Library Reading Room",
      category: "Electricity & Power",
      location: "Central Library, 2nd Floor",
      status: "pending_review",
      priority: "medium",
      department: "Electrical Department",
      affectedUsersCount: 6,
      linkedComplaints: [
        {
          id: "CMP-1040",
          title: "Overhead lights flickering and sockets tripping",
          studentName: "Vikram Joshi",
          location: "Central Library, 2nd Floor",
          createdAt: minsAgo(60),
        },
      ],
      aiRecommendation: {
        summary:
          "Voltage fluctuation and tripped circuit breakers reported in Central Library 2nd floor reading zone.",
        recommendedCategory: "Electricity & Power",
        recommendedPriority: "critical",
        priorityReason:
          "Electrical tripping in a high-occupancy study hall poses equipment and safety risks.",
        recommendedDepartment: "Electrical Department",
        departmentReason:
          "Panel load check and breaker replacement require licensed campus electricians.",
        duplicateGroupCount: 6,
        generatedAt: minsAgo(55),
      },
      isAiApproved: false,
      adminNotes: [],
      resolutionNote: "",
      evidenceFileNames: [],
      timeline: [
        {
          id: "inc-evt-4",
          timestamp: minsAgo(60),
          actorName: "Triage Workflow",
          actorRole: "system",
          action: "Incident created from clustered complaints",
          detail: "1 linked complaint(s), 6 affected users.",
        },
      ],
      createdAt: minsAgo(60),
      updatedAt: minsAgo(55),
    },
  ],
  aiDecisions: [
    {
      id: "DEC-901",
      incidentId: "INC-204",
      incidentTitle: "Hostel Block B 3rd Floor Wi-Fi Access Point Failure",
      recommendedPriority: "high",
      approvedPriority: "high",
      recommendedDepartment: "IT Department",
      approvedDepartment: "IT Department",
      wasOverridden: false,
      reviewedBy: "Meera Nair",
      reviewedAt: minsAgo(95),
    },
  ],
  notifications: [
    {
      id: "NTF-1",
      title: "Complaint linked to Incident INC-204",
      message:
        "Your Wi-Fi report CMP-1041 was linked to an active incident managed under IT Department.",
      isRead: false,
      relatedType: "complaint",
      relatedId: "CMP-1041",
      createdAt: minsAgo(90),
    },
    {
      id: "NTF-2",
      title: "Pending AI Review: INC-205",
      message:
        "Central Library power fluctuation flagged as critical priority recommendation.",
      isRead: false,
      relatedType: "incident",
      relatedId: "INC-205",
      createdAt: minsAgo(55),
    },
  ],
};
