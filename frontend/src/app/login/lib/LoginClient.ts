import type { LoginRequest } from "./interfaces/LoginRequest";
import type { LoginFormData } from "../types/LoginFormData";
import type { LoginResponse } from "../types/LoginResponse";

/**
 * Implements the user login request contract.
 * 
 * TODO: Implement the actual login logic. The current implementation is a placeholder.
 */
class LoginClient implements LoginRequest {
  public async login(formData: LoginFormData): Promise<LoginResponse> {
    console.log(formData);
    return {
      success: true,
    };
  }
}

export { LoginClient };
