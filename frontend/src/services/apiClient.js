import axios from "axios";
import { tokenStorage } from "@/utils/tokenStorage";

export const USE_MOCKS =
  import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS === "true";

let onUnauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorizedHandler = handler;
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject({
        message:
          "Network error: unable to reach the CampusFlow server. Check your connection and try again.",
        status: 0,
        code: "NETWORK_ERROR",
      });
    }

    const { status, data } = error.response;

    if (status === 401) {
      tokenStorage.clear();
      if (onUnauthorizedHandler) {
        onUnauthorizedHandler();
      }
    }

    return Promise.reject({
      message:
        data?.detail ||
        data?.message ||
        `Request failed with status ${status}.`,
      status,
      code: data?.code,
    });
  }
);

export function toApiError(err) {
  if (
    typeof err === "object" &&
    err !== null &&
    "message" in err &&
    "status" in err
  ) {
    return err;
  }
  if (err instanceof Error) {
    return { message: err.message, status: 500 };
  }
  return { message: "An unexpected error occurred.", status: 500 };
}
