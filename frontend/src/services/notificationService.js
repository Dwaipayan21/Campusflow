import { apiClient, USE_MOCKS } from "@/services/apiClient";

export const notificationService = {
  async getNotifications() {
    if (USE_MOCKS) {
      const { mockDb } = await import("@/mocks/mockStore");
      return [...mockDb.notifications];
    }
    const { data } = await apiClient.get("/api/notifications");
    return data;
  },

  async markAsRead(id) {
    if (USE_MOCKS) {
      const { mockDb } = await import("@/mocks/mockStore");
      const found = mockDb.notifications.find((n) => n.id === id);
      if (found) {
        found.isRead = true;
      }
      return found ? { ...found } : null;
    }
    const { data } = await apiClient.patch(`/api/notifications/${id}/read`);
    return data;
  },
};
