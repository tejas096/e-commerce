import axios from "axios";

const DEFAULT_API_ORIGIN = "http://localhost:5000";

export const API_ORIGIN: string =
  import.meta.env.VITE_API_ORIGIN?.replace(/\/+$/, "") || DEFAULT_API_ORIGIN;

/**
 * Shared Axios instance configured for cookie-based authentication (`token` httpOnly cookie).
 */
export const apiClient = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  withCredentials: true,
  headers:{
    "Content-Type":"application/json"
  }
});

export interface BackendValidationIssue {
  path: string;
  message: string;
}

export interface ParsedApiError {
  message: string;
  status?: number;
  fieldErrors: Record<string, string>;
}

interface RawBackendErrorBody {
  message?: unknown;
  errors?: unknown;
}

/**
 * Normalizes Axios / backend errors (Zod validation issues, ExpressError, rate limits, network failures)
 * without masking status-specific backend messages.
 */
export function parseApiError(error: unknown): ParsedApiError {
  if (!axios.isAxiosError(error)) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "An unexpected error occurred. Please try again.",
      fieldErrors: {},
    };
  }

  if (!error.response) {
    return {
      message:
        "Unable to reach the server. Please verify the backend is running and try again.",
      fieldErrors: {},
    };
  }

  const { status, data } = error.response;
  const fieldErrors: Record<string, string> = {};

  if (typeof data === "string" && data.trim().length > 0) {
    return { message: data, status, fieldErrors };
  }

  if (data && typeof data === "object") {
    const body = data as RawBackendErrorBody;

    if (Array.isArray(body.errors)) {
      for (const issue of body.errors) {
        if (
          issue &&
          typeof issue === "object" &&
          typeof (issue as BackendValidationIssue).path === "string" &&
          typeof (issue as BackendValidationIssue).message === "string"
        ) {
          const typedIssue = issue as BackendValidationIssue;
          if (typedIssue.path && !fieldErrors[typedIssue.path]) {
            fieldErrors[typedIssue.path] = typedIssue.message;
          }
        }
      }
    }

    if (typeof body.message === "string" && body.message.trim().length > 0) {
      return {
        message: body.message,
        status,
        fieldErrors,
      };
    }
  }

  return {
    message: `Request failed with status ${status}. Please try again.`,
    status,
    fieldErrors,
  };
}
