import type { User, UserCreate, UserUpdate } from "../types/auth";
import { api } from "./api";

export const adminService = {
  // User Management
  async getUsers(skip = 0, limit = 100): Promise<User[]> {
    const response = await api.get(`/admin/users?skip=${skip}&limit=${limit}`);
    return response.data as User[];
  },

  async createUser(userData: UserCreate): Promise<User> {
    const response = await api.post("/admin/users", userData);
    return response.data as User;
  },

  async updateUser(userId: number, userData: UserUpdate): Promise<User> {
    const response = await api.put(`/admin/users/${userId}`, userData);
    return response.data as User;
  },

  async deleteUser(userId: number): Promise<void> {
    await api.delete(`/admin/users/${userId}`);
  },

  // Workout Templates (for future use)
  async getWorkoutTemplates(skip = 0, limit = 100): Promise<unknown[]> {
    const response = await api.get(`/admin/workout-templates?skip=${skip}&limit=${limit}`);
    return response.data as unknown[];
  },
};
