import { apiClient, USE_MOCKS } from "@/services/apiClient";
import { tokenStorage } from "@/utils/tokenStorage";

export const authService = {
  async login(payload) {
    if (USE_MOCKS) {
      const { MOCK_USERS, mockDb } = await import("@/mocks/mockStore");
      const found =
        MOCK_USERS.find(
          (u) => u.email.toLowerCase() === payload.email.toLowerCase()
        ) || MOCK_USERS[0];
      mockDb.currentUserId = found.id;
      return {
        accessToken: `mock-token-${found.role}`,
        tokenType: "Bearer",
        user: found,
      };
    }

    const { data } = await apiClient.post("/api/auth/login", payload);
    return data;
  },

  async register(payload) {
    if (USE_MOCKS) {
      const { MOCK_USERS, mockDb } = await import("@/mocks/mockStore");
      const newUser = {
        id: `usr-${Date.now()}`,
        name: payload.name,
        email: payload.email,
        role: payload.role,
        department: payload.department,
        createdAt: new Date().toISOString(),
      };
      MOCK_USERS.push(newUser);
      mockDb.currentUserId = newUser.id;
      return {
        accessToken: `mock-token-${newUser.role}`,
        tokenType: "Bearer",
        user: newUser,
      };
    }

    const { data } = await apiClient.post("/api/auth/register", payload);
    return data;
  },

  async getMe() {
    if (USE_MOCKS) {
      const { MOCK_USERS, mockDb } = await import("@/mocks/mockStore");
      const token = tokenStorage.get();
      if (!token) {
        throw { message: "Not authenticated", status: 401 };
      }
      const roleFromToken = token.replace("mock-token-", "");
      const user =
        MOCK_USERS.find((u) => u.id === mockDb.currentUserId) ||
        MOCK_USERS.find((u) => u.role === roleFromToken) ||
        MOCK_USERS[0];
      return user;
    }

    const { data } = await apiClient.get("/api/auth/me");
    return data;
  },

  async logout() {
    if (USE_MOCKS) {
      tokenStorage.clear();
      return;
    }

    try {
      await apiClient.post("/api/auth/logout");
    } finally {
      tokenStorage.clear();
    }
  },
};
