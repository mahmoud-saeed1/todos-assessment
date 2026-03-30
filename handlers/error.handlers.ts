import axios from "axios";
import type {
  IApiError,
  IUserFriendlyError,
} from "@/interfaces/error.interface";

/*~~~~~~~~$ Constants $~~~~~~~~*/
const DEFAULT_ERROR_MESSAGE = "Something went wrong with this request";

/*~~~~~~~~$ Guards $~~~~~~~~*/
function isApiError(error: unknown): error is IApiError {
  return (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    "status" in error &&
    "isNetworkError" in error
  );
}

/*~~~~~~~~$ Helpers $~~~~~~~~*/
function extractResponseMessage(data: unknown): string | undefined {
  if (typeof data === "string") {
    return data;
  }

  if (typeof data === "object" && data !== null && "message" in data) {
    const value = data.message;
    return typeof value === "string" ? value : undefined;
  }

  return undefined;
}

/*~~~~~~~~$ Public API $~~~~~~~~*/
export function normalizeApiError(error: unknown): IApiError {
  if (isApiError(error)) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const message =
      extractResponseMessage(error.response?.data) ??
      error.message ??
      DEFAULT_ERROR_MESSAGE;

    return {
      message,
      status,
      isNetworkError: !error.response,
      rawMessage: error.message,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      status: 0,
      isNetworkError: false,
      rawMessage: error.message,
    };
  }

  return {
    message: DEFAULT_ERROR_MESSAGE,
    status: 0,
    isNetworkError: false,
  };
}

export function buildUserFriendlyError(error: unknown): IUserFriendlyError {
  const normalizedError = normalizeApiError(error);

  if (normalizedError.isNetworkError) {
    return {
      title: "Connection issue",
      description: "We could not reach the task api",
      hint: "Run npm run dev or run npm run mock api in another terminal then try again",
    };
  }

  if (normalizedError.status === 400) {
    return {
      title: "Invalid data",
      description: "Some input is not valid",
      hint: normalizedError.message,
    };
  }

  if (normalizedError.status === 404) {
    return {
      title: "Task not found",
      description: "This task may be removed or changed",
      hint: "Refresh board and try again",
    };
  }

  if (normalizedError.status >= 500) {
    return {
      title: "Server issue",
      description: "Server could not finish this request",
      hint: "Try again in a moment",
    };
  }

  return {
    title: "Request failed",
    description: normalizedError.message || DEFAULT_ERROR_MESSAGE,
    hint: "Refresh board and try again",
  };
}
