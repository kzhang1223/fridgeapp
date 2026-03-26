import type { RegisterFormData } from "../../types/RegisterFormData";

/**
 * Specifies the contract for a user registration request.
 */
interface RegisterRequest {
  login(FormData: RegisterFormData): Promise<void>;
}

export type { RegisterRequest };
