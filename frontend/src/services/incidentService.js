import { apiClient, USE_MOCKS } from "@/services/apiClient";

export const incidentService = {
  async getIncidents() {
    if (USE_MOCKS) {
      const { mockDb } = await import("@/mocks/mockStore");
      return [...mockDb.incidents];
    }
    const { data } = await apiClient.get("/api/incidents");
    return data;
  },

  async getIncidentById(id) {
    if (USE_MOCKS) {
      const { mockDb } = await import("@/mocks/mockStore");
      const found = mockDb.incidents.find((inc) => inc.id === id);
      if (!found) {
        throw { message: `Incident ${id} not found.`, status: 404 };
      }
      return {
        ...found,
        adminNotes: [...(found.adminNotes || [])],
        evidenceFileNames: [...(found.evidenceFileNames || [])],
        timeline: [...(found.timeline || [])],
      };
    }
    const { data } = await apiClient.get(`/api/incidents/${id}`);
    return data;
  },

  async getIncidentTimeline(id) {
    if (USE_MOCKS) {
      const { mockDb } = await import("@/mocks/mockStore");
      const found = mockDb.incidents.find((inc) => inc.id === id);
      if (!found) {
        throw { message: `Incident ${id} not found.`, status: 404 };
      }
      return {
        incidentId: id,
        events: [...(found.timeline || [])],
      };
    }
    const { data } = await apiClient.get(`/api/incidents/${id}/timeline`);
    return data;
  },

  async updateIncidentStatus(id, payload) {
    if (USE_MOCKS) {
      const { mockDb, MOCK_USERS } = await import("@/mocks/mockStore");
      const found = mockDb.incidents.find((inc) => inc.id === id);
      if (!found) {
        throw { message: `Incident ${id} not found.`, status: 404 };
      }
      const adminUser =
        MOCK_USERS.find((u) => u.id === mockDb.currentUserId) || MOCK_USERS[1];
      const now = new Date().toISOString();
      found.status = payload.status;
      found.updatedAt = now;
      if (payload.progressNote) {
        found.adminNotes = found.adminNotes || [];
        found.adminNotes.unshift({
          id: `note-${Date.now()}`,
          timestamp: now,
          author: adminUser.name,
          note: payload.progressNote,
        });
      }
      found.timeline = found.timeline || [];
      found.timeline.push({
        id: `inc-evt-${Date.now()}`,
        timestamp: now,
        actorName: adminUser.name,
        actorRole: "admin",
        action: `Status updated to ${payload.status}`,
        detail: payload.progressNote || undefined,
      });
      return { ...found };
    }
    const { data } = await apiClient.patch(
      `/api/incidents/${id}/status`,
      payload
    );
    return data;
  },

  async resolveIncident(id, payload) {
    if (USE_MOCKS) {
      const { mockDb, MOCK_USERS } = await import("@/mocks/mockStore");
      const found = mockDb.incidents.find((inc) => inc.id === id);
      if (!found) {
        throw { message: `Incident ${id} not found.`, status: 404 };
      }
      const adminUser =
        MOCK_USERS.find((u) => u.id === mockDb.currentUserId) || MOCK_USERS[1];
      const now = new Date().toISOString();
      found.status = "resolved";
      found.resolutionNote = payload.resolutionNote;
      if (payload.evidence) {
        found.evidenceFileNames = [
          ...(found.evidenceFileNames || []),
          payload.evidence.name,
        ];
      }
      found.updatedAt = now;
      found.timeline = found.timeline || [];
      found.timeline.push({
        id: `inc-evt-${Date.now()}`,
        timestamp: now,
        actorName: adminUser.name,
        actorRole: "admin",
        action: "Incident marked resolved",
        detail: payload.resolutionNote,
      });
      return { ...found };
    }

    const formData = new FormData();
    formData.append("resolutionNote", payload.resolutionNote);
    if (payload.evidence) {
      formData.append("evidence", payload.evidence);
    }
    const { data } = await apiClient.post(
      `/api/incidents/${id}/resolve`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return data;
  },

  async verifyIncident(id, payload = {}) {
    if (USE_MOCKS) {
      const { mockDb, MOCK_USERS } = await import("@/mocks/mockStore");
      const found = mockDb.incidents.find((inc) => inc.id === id);
      if (!found) {
        throw { message: `Incident ${id} not found.`, status: 404 };
      }
      const actor =
        MOCK_USERS.find((u) => u.id === mockDb.currentUserId) || MOCK_USERS[1];
      const now = new Date().toISOString();
      found.status = "verified";
      found.updatedAt = now;
      found.timeline = found.timeline || [];
      found.timeline.push({
        id: `inc-evt-${Date.now()}`,
        timestamp: now,
        actorName: actor.name,
        actorRole: actor.role,
        action: "Resolution verified",
        detail: payload.comment || undefined,
      });
      return { ...found };
    }
    const { data } = await apiClient.post(`/api/incidents/${id}/verify`, payload);
    return data;
  },

  async reopenIncident(id, payload) {
    if (USE_MOCKS) {
      const { mockDb, MOCK_USERS } = await import("@/mocks/mockStore");
      const found = mockDb.incidents.find((inc) => inc.id === id);
      if (!found) {
        throw { message: `Incident ${id} not found.`, status: 404 };
      }
      const actor =
        MOCK_USERS.find((u) => u.id === mockDb.currentUserId) || MOCK_USERS[1];
      const now = new Date().toISOString();
      found.status = "reopened";
      found.updatedAt = now;
      found.timeline = found.timeline || [];
      found.timeline.push({
        id: `inc-evt-${Date.now()}`,
        timestamp: now,
        actorName: actor.name,
        actorRole: actor.role,
        action: "Incident reopened",
        detail: payload.reason,
      });
      return { ...found };
    }
    const { data } = await apiClient.post(`/api/incidents/${id}/reopen`, payload);
    return data;
  },
};
