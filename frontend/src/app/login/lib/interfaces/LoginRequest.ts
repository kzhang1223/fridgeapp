import type { LoginFormData } from "../../types/LoginFormData";
import type { LoginResponse } from "../../types/LoginResponse";

/**
 * Specifies the contract for a user login request.
 */
interface LoginRequest {
  login(formData: LoginFormData): Promise<LoginResponse>;
}

export type { LoginRequest };
