import { apiClient, USE_MOCKS } from "@/services/apiClient";

export const adminService = {
  async getDashboardSummary() {
    if (USE_MOCKS) {
      const { mockDb } = await import("@/mocks/mockStore");
      const incidents = mockDb.incidents;
      return {
        totalComplaintsCount: mockDb.complaints.length,
        activeIncidentsCount: incidents.filter(
          (i) => i.status !== "verified" && i.status !== "resolved"
        ).length,
        pendingIncidentsCount: incidents.filter(
          (i) => i.status === "pending_review" || i.status === "reopened"
        ).length,
        resolvedIncidentsCount: incidents.filter(
          (i) => i.status === "verified" || i.status === "resolved"
        ).length,
        highPriorityIncidentsCount: incidents.filter(
          (i) => i.priority === "high" || i.priority === "critical"
        ).length,
        pendingAiReviewsCount: incidents.filter((i) => !i.isAiApproved).length,
      };
    }
    const { data } = await apiClient.get("/api/admin/dashboard");
    return data;
  },

  async getEscalations() {
    if (USE_MOCKS) {
      const { mockDb } = await import("@/mocks/mockStore");
      return mockDb.incidents.filter(
        (i) =>
          i.priority === "critical" ||
          i.priority === "high" ||
          i.status === "reopened"
      );
    }
    const { data } = await apiClient.get("/api/admin/escalations");
    return data;
  },

  async approveIncident(id, payload) {
    if (USE_MOCKS) {
      const { mockDb, MOCK_USERS } = await import("@/mocks/mockStore");
      const inc = mockDb.incidents.find((item) => item.id === id);
      if (!inc) {
        throw { message: `Incident ${id} not found.`, status: 404 };
      }
      const wasOverridden =
        (payload.category && payload.category !== inc.aiRecommendation.recommendedCategory) ||
        payload.priority !== inc.aiRecommendation.recommendedPriority ||
        payload.department !== inc.aiRecommendation.recommendedDepartment;

      if (payload.category) {
        inc.category = payload.category;
      }
      inc.priority = payload.priority;
      inc.department = payload.department;
      inc.isAiApproved = true;
      if (inc.status === "pending_review") {
        inc.status = "in_progress";
      }
      const now = new Date().toISOString();
      inc.updatedAt = now;

      const adminUser =
        MOCK_USERS.find((u) => u.id === mockDb.currentUserId) || MOCK_USERS[1];
      inc.timeline = inc.timeline || [];
      inc.timeline.push({
        id: `inc-evt-${Date.now()}`,
        timestamp: now,
        actorName: adminUser.name,
        actorRole: "admin",
        action: wasOverridden
          ? "AI recommendation overridden"
          : "AI recommendation approved",
        detail: `Category: ${inc.category}, Priority: ${inc.priority}, Department: ${inc.department}`,
      });

      mockDb.aiDecisions.unshift({
        id: `DEC-${902 + mockDb.aiDecisions.length}`,
        incidentId: inc.id,
        incidentTitle: inc.title,
        recommendedPriority: inc.aiRecommendation.recommendedPriority,
        approvedPriority: payload.priority,
        recommendedDepartment: inc.aiRecommendation.recommendedDepartment,
        approvedDepartment: payload.department,
        wasOverridden,
        overrideReason: payload.overrideReason,
        reviewedBy: adminUser.name,
        reviewedAt: now,
      });

      return { ...inc };
    }
    const { data } = await apiClient.post(
      `/api/admin/incidents/${id}/approve`,
      payload
    );
    return data;
  },

  async getAiDecisions() {
    if (USE_MOCKS) {
      const { mockDb } = await import("@/mocks/mockStore");
      return [...mockDb.aiDecisions];
    }
    const { data } = await apiClient.get("/api/admin/ai-decisions");
    return data;
  },
};
