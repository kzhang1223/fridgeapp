type LoginUser = {
  userid: number;
  color: string;
  username: string;
  firstname: string;
  lastname: string;
  address: string;
};

type LoginResponse =
  | { status: "success"; user: LoginUser }
  | { status: "not_found"; message: string }
  | { status: "invalid_request"; message: string }
  | { status: "error"; message: string };

export type { LoginResponse, LoginUser };
