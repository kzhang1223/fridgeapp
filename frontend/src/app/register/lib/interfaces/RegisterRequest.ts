import type { RegisterFormData } from "../../types/RegisterFormData";
import type { RegisterResponse } from "../../types/RegisterResponse";

/**
 * Specifies the contract for a user registration request.
 */
interface RegisterRequest {
  login(FormData: RegisterFormData): Promise<RegisterResponse>;
}

export type { RegisterRequest };
