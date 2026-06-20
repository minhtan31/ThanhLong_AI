import axios from "axios";

export const API_BASE_URL = "http://127.0.0.1:8000";

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export default axiosClient;