import { useState, useEffect, useCallback } from 'react';
import {adminService} from "../services/adminService.ts";
import type { UserCreate, User} from "../types/auth.ts";

interface UseUsersReturn {
  users: User[];
  loading: boolean;
  error: string;
  loadUsers: () => Promise<void>;
  createUser: (userData: UserCreate) => Promise<void>;
  updateUser: (id: number, userData: Partial<User>) => Promise<void>;
  deleteUser: (id: number) => Promise<void>;
  clearError: () => void;
}

export const useUsers = (): UseUsersReturn => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await adminService.getUsers();
      setUsers(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load users';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = useCallback(async (userData: UserCreate) => {
    const newUser = await adminService.createUser(userData);
    setUsers(prev => [...prev, newUser]);
  }, []);

  const updateUser = useCallback(async (id: number, userData: Partial<User>) => {
    const updatedUser = await adminService.updateUser(id, userData);
    setUsers(prev => prev.map(u => u.id === id ? updatedUser : u));
  }, []);

  const deleteUser = useCallback(async (id: number) => {
    await adminService.deleteUser(id);
    setUsers(prev => prev.filter(u => u.id !== id));
  }, []);

  const clearError = useCallback(() => {
    setError('');
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  return {
    users,
    loading,
    error,
    loadUsers,
    createUser,
    updateUser,
    deleteUser,
    clearError,
  };
};