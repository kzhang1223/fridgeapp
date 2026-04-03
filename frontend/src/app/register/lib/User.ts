import { API_BASE_URL } from "@/app/lib/api";
import type { RegisterFormData } from "../types/RegisterFormData";
import type { RegisterResponse } from "../types/RegisterResponse";
import type { RegisterRequest } from "./interfaces/RegisterRequest";

class User implements RegisterRequest {
  async login(formData: RegisterFormData): Promise<RegisterResponse> {
    let response: Response;

    try {
      response = await fetch(`${API_BASE_URL}/v1/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          color: formData.color,
          username: formData.username,
          firstName: formData.firstName,
          lastName: formData.lastName,
          address: formData.address,
        }),
      });
    } catch {
      return { success: false, error: "Request failed" };
    }

    let body: unknown;
    try {
      body = await response.json();
    } catch {
      return { success: false, error: "Failed to parse response from server" };
    }

    if (response.status === 201) {
      return { success: true };
    }

    if (response.status === 400 || response.status === 409) {
      const errorBody = body as { error?: string };

      return { success: false, error: errorBody.error ?? "Request failed" };
    }

    return { success: false, error: "Request failed" };
  }
}

export { User };
