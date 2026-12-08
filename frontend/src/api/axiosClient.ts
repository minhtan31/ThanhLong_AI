import axios from "axios";

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ||
  "http://127.0.0.1:8000";

export const resolveResultImageUrl = (url: string) =>
  url.startsWith("http") || url.startsWith("data:") ? url : `${API_BASE_URL}${url}`;

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

export default axiosClient;
