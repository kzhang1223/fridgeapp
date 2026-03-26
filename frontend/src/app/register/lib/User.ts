import type { RegisterRequest } from "./interfaces/RegisterRequest";
import type { RegisterFormData } from "../types/RegisterFormData";

class User implements RegisterRequest {
  async login(FormData: RegisterFormData): Promise<void> {
    console.log(FormData);
    return void 0;
  }
}

export { User };
