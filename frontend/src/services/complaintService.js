import { apiClient, USE_MOCKS } from "@/services/apiClient";

export const complaintService = {
  async createComplaint(payload) {
    if (USE_MOCKS) {
      const { mockDb, MOCK_USERS } = await import("@/mocks/mockStore");
      const currentUser =
        MOCK_USERS.find((u) => u.id === mockDb.currentUserId) || MOCK_USERS[0];
      const now = new Date().toISOString();
      const newComplaint = {
        id: `CMP-${1043 + mockDb.complaints.length}`,
        title: payload.title,
        description: payload.description,
        category: payload.category,
        location: payload.location,
        status: "ai_processing",
        studentId: currentUser.id,
        studentName: currentUser.name,
        attachments: payload.attachment
          ? [
              {
                id: `att-${Date.now()}`,
                fileName: payload.attachment.name,
                fileType: payload.attachment.type,
                fileSize: payload.attachment.size,
              },
            ]
          : [],
        timeline: [
          {
            id: `evt-${Date.now()}`,
            timestamp: now,
            actorName: currentUser.name,
            actorRole: "student",
            action: "Complaint submitted",
            detail: `Logged under ${payload.category} at ${payload.location}.`,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      mockDb.complaints.unshift(newComplaint);
      return { complaint: newComplaint };
    }

    if (payload.attachment) {
      const formData = new FormData();
      formData.append("title", payload.title);
      formData.append("description", payload.description);
      formData.append("category", payload.category);
      formData.append("location", payload.location);
      formData.append("attachment", payload.attachment);

      const { data } = await apiClient.post("/api/complaints", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    }

    const { data } = await apiClient.post("/api/complaints", {
      title: payload.title,
      description: payload.description,
      category: payload.category,
      location: payload.location,
    });
    return data;
  },

  async getMyComplaints() {
    if (USE_MOCKS) {
      const { mockDb } = await import("@/mocks/mockStore");
      return [...mockDb.complaints];
    }

    const { data } = await apiClient.get("/api/complaints/my");
    return data;
  },

  async getComplaintById(id) {
    if (USE_MOCKS) {
      const { mockDb } = await import("@/mocks/mockStore");
      const found = mockDb.complaints.find((c) => c.id === id);
      if (!found) {
        throw { message: `Complaint ${id} not found.`, status: 404 };
      }
      return found;
    }

    const { data } = await apiClient.get(`/api/complaints/${id}`);
    return data;
  },

  async getAllComplaints() {
    if (USE_MOCKS) {
      const { mockDb } = await import("@/mocks/mockStore");
      return [...mockDb.complaints];
    }

    const { data } = await apiClient.get("/api/complaints");
    return data;
  },
};
