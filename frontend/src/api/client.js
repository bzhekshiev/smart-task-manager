import axios from "axios";

const api = axios.create({
  baseURL: "/api/v1",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const detail = err.response?.data?.detail || err.message || "Unknown error";
    return Promise.reject(new Error(detail));
  }
);

// Tasks
export const getTasks = (params) => api.get("/tasks", { params }).then((r) => r.data);
export const getTask = (id) => api.get(`/tasks/${id}`).then((r) => r.data);
export const createTask = (data) => api.post("/tasks", data).then((r) => r.data);
export const updateTask = (id, data) => api.patch(`/tasks/${id}`, data).then((r) => r.data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);

// LLM
export const categorizeTask = (id) => api.post(`/llm/tasks/${id}/categorize`).then((r) => r.data);
export const decomposeTask = (id) => api.post(`/llm/tasks/${id}/decompose`).then((r) => r.data);
export const suggestPriority = (id) => api.post(`/llm/tasks/${id}/suggest-priority`).then((r) => r.data);
export const getWorkloadSummary = () => api.post("/llm/workload-summary").then((r) => r.data);
