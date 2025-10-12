export type User = {
  id: number;
  email: string;
  username: string;
  full_name?: string;
  is_active: boolean;
  is_admin: boolean;
  created_at: string;
  updated_at: string;
};

export type UserCreate = {
  email: string;
  username: string;
  password: string;
  full_name?: string;
};

export type UserUpdate = {
  email?: string;
  username?: string;
  full_name?: string;
  password?: string;
};

export type LoginCredentials = {
  username: string;
  password: string;
};

export type Token = {
  access_token: string;
  token_type: string;
};

export type AuthContextType = {
  user: User | null;
  token: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (userData: UserCreate) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  loading: boolean;
};
