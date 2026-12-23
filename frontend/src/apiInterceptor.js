
import axios from "axios";
import { serverUrl } from "./App";

const server = import.meta.env.VITE_SERVER_URL;

const api = axios.create({
  baseURL: server,
  withCredentials: true,
});

const getCsrfToken = () => {
  const cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrf_Token="));

  return cookie
    ? decodeURIComponent(cookie.split("=")[1])
    : null;
};

// Prevent multiple CSRF refresh requests simultaneously
let csrfRefreshPromise = null;

const refreshCsrfToken = () => {
  if (!csrfRefreshPromise) {
    csrfRefreshPromise = api
      .post("/api/auth/refresh-csrf")
      .finally(() => {
        csrfRefreshPromise = null;
      });
  }

  return csrfRefreshPromise;
};


// REQUEST INTERCEPTOR
api.interceptors.request.use(async (config) => {
  const safeMethods = ["get", "head", "options"];

  if (safeMethods.includes(config.method?.toLowerCase())) {
    return config;
  }

  let csrfToken = getCsrfToken();

  // If cookie is missing, generate a new CSRF token
  if (
    !csrfToken &&
    !config.url?.includes("/refresh-csrf")
  ) {
    await refreshCsrfToken();

    csrfToken = getCsrfToken();
  }

  if (csrfToken) {
    config.headers.set("x-csrf-token", csrfToken);
  }

  return config;
});


// RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const status = error.response?.status;
    const code = error.response?.data?.code;

    // CASE 1: CSRF token expired, missing or invalid
    if (
      status === 403 &&
      [
        "CSRF_TOKEN_MISSING",
        "CSRF_TOKEN_EXPIRED",
        "CSRF_TOKEN_INVALID",
      ].includes(code) &&
      !originalRequest._csrfRetry &&
      !originalRequest.url?.includes("/refresh-csrf")
    ) {
      originalRequest._csrfRetry = true;

      try {
        // Generate a new CSRF token
        await refreshCsrfToken();

        // Retry original request with new CSRF token
        return api(originalRequest);

      } catch (csrfError) {
        return Promise.reject(csrfError);
      }
    }


    // CASE 2: Access token expired
    if (
      status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/api/auth/refresh")
    ) {
      originalRequest._retry = true;

      try {
        await api.post("/api/auth/refresh");

        return api(originalRequest);

      } catch (refreshError) {
        console.log("Session expired. Please log in again.");

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
