import axios from "axios";
import type { IApiError } from "@/interfaces/error.interface";
import { demoAdapter } from "@/lib/demoApi";

/*~~~~~~~~$ API Target $~~~~~~~~*/
// An explicit URL always wins. Without one, development talks to the local
// json-server, and a deployed build uses the in-browser demo API.
const API_BASE_URL =
  process.env.NEXT_PUBLIC_TASKS_API_BASE_URL ??
  (process.env.NODE_ENV === "development" ? "http://localhost:4000" : null);

/*~~~~~~~~$ Axios Singleton $~~~~~~~~*/
export const apiClient = axios.create({
  ...(API_BASE_URL ? { baseURL: API_BASE_URL } : { adapter: demoAdapter }),
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const messageFromResponse =
      typeof error.response?.data === "object" &&
      error.response?.data !== null &&
      "message" in error.response.data &&
      typeof error.response.data.message === "string"
        ? error.response.data.message
        : undefined;

    const normalizedError: IApiError = {
      message:
        messageFromResponse ??
        error.message ??
        "Something went wrong while contacting the API.",
      status: error.response?.status ?? 0,
      isNetworkError: !error.response,
      rawMessage: error.message,
    };

    return Promise.reject(normalizedError);
  },
);
