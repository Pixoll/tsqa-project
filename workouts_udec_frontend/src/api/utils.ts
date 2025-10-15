import type { HttpValidationError } from "@/api/types.gen";
import { AxiosError, CanceledError } from "axios";

export function parseError(error: unknown, defaultMessage = "Unknown error"): string {
  if (!error) {
    return defaultMessage;
  }

  if (error instanceof CanceledError) {
    return "Cancelled";
  }

  if (error instanceof AxiosError || error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error || defaultMessage;
  }

  if (typeof error === "object" && "detail" in error) {
    if (typeof error.detail === "string") {
      return error.detail;
    }

    if (error.detail
      && typeof error.detail === "object"
      && "msg" in error.detail
      && typeof error.detail.msg === "string"
    ) {
      return error.detail.msg;
    }

    if (Array.isArray(error.detail)) {
      const validationError = error as HttpValidationError;
      const errorMessage = validationError.detail?.map(e => e.msg).join(", ");
      return errorMessage ?? defaultMessage;
    }
  }

  return defaultMessage;
}
