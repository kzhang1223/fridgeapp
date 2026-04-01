import { API_BASE_URL } from "@/app/lib/api";
import type { LoginFormData } from "../types/LoginFormData";
import type { LoginResponse, LoginUser } from "../types/LoginResponse";
import type { LoginRequest } from "./interfaces/LoginRequest";

function isErrorBody(value: unknown): value is { error: string } {
  return (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
  );
}

function isUserRow(value: unknown): value is LoginUser {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const object = value as Record<string, unknown>;
  return (
    typeof object.userid === "number" &&
    typeof object.color === "string" &&
    typeof object.username === "string" &&
    typeof object.firstname === "string" &&
    typeof object.lastname === "string" &&
    typeof object.address === "string"
  );
}

class LoginClient implements LoginRequest {
  public async login(formData: LoginFormData): Promise<LoginResponse> {
    const userName = encodeURIComponent(formData.username);
    const response = await fetch(
      `${API_BASE_URL}/v1/users?usernames[]=${userName}`,
      {
        method: "GET",
      },
    );

    console.log(response);

    let body: unknown;
    try {
      body = await response.json();
    } catch {
      return {
        status: "error",
        message: "Failed to parse response from server",
      };
    }

    if (response.status === 200) {
      if (!Array.isArray(body) || body.length !== 1 || !isUserRow(body[0])) {
        return { status: "error", message: "Unexpected response from server" };
      }
      return { status: "success", user: body[0] };
    }

    if (response.status === 404) {
      if (isErrorBody(body) && body.error === "User not found") {
        return { status: "not_found", message: body.error };
      }
      return { status: "error", message: "Unexpected response from server" };
    }

    if (response.status === 400) {
      return {
        status: "invalid_request",
        message: "Invalid query parameters",
      };
    }

    return {
      status: "error",
      message: "Request failed",
    };
  }
}

export { LoginClient };
