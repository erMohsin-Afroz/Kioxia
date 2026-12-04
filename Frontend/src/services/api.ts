import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:5000/api/v1";

/**
 * All authenticated requests use the HttpOnly session cookie.
 * The browser attaches this cookie automatically because withCredentials
 * is enabled. Do not store or attach access/refresh JWTs in the frontend.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
