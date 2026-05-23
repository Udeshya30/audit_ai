import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const AUTH_KEY = "audit_ai_auth";

const api = axios.create({
  baseURL: BASE_URL,
});

api.interceptors.request.use((config) => {
  const auth = getStoredAuth();
  if (auth?.access_token) {
    config.headers.Authorization = `Bearer ${auth.access_token}`;
  }
  return config;
});

export const getStoredAuth = () => {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY) || "null");
  } catch {
    return null;
  }
};

export const storeAuth = (auth) => {
  localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
};

export const clearStoredAuth = () => {
  localStorage.removeItem(AUTH_KEY);
};

export const signup = (payload) => api.post("/auth/signup", payload);

export const login = (payload) => api.post("/auth/login", payload);

export const logout = () => api.post("/auth/logout");

export const forgotPassword = (email) => api.post("/auth/forgot-password", { email });

export const resetPassword = (token, password) => api.post("/auth/reset-password", { token, password });

export const fetchMe = () => api.get("/auth/me");

export const uploadPdf = async (file) => {
  const form = new FormData();
  form.append("file", file);

  return api.post("/summary/pdf", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const fetchReports = () => api.get("/reports");

export const fetchReport = (reportId) => api.get(`/reports/${reportId}`);

export const deleteReport = (reportId) => api.delete(`/reports/${reportId}`);

export const chatWithReport = (reportId, question) => {
  return api.post(`/reports/${reportId}/chat`, { question });
};

export const evaluateSummary = async (generated, reference) => {
  return api.post("/evaluate", {
    generated_summary: generated,
    reference_summary: reference,
  });
};

export const exportPdf = async (payload) => {
  return api.post("/export/pdf", payload, { responseType: "blob" });
};

export const exportExcel = async (payload) => {
  return api.post("/export/excel", payload, { responseType: "blob" });
};
