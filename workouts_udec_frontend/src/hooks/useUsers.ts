import api, { type Result, type User, type UserCreate, type UserUpdate } from "@/api";
import { useCallback, useEffect, useState } from "react";

type UseUsersReturn = {
  users: User[];
  loading: boolean;
  loadError: string;
  loadUsers: () => Promise<void>;
  createUser: (userData: UserCreate) => Promise<Result<User>>;
  updateUser: (id: number, userData: Partial<User>) => Promise<Result<User>>;
  deleteUser: (id: number) => Promise<Result<undefined>>;
};

export function useUsers(): UseUsersReturn {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const result = await api.readUsersApiAdminUsersGet();

      if (result.error) {
        setLoadError(api.parseError(result.error, "Failed to load users"));
      } else {
        setUsers(result.data);
      }
    } catch (error) {
      setLoadError(api.parseError(error, "Failed to load users"));
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = useCallback(async (userData: UserCreate): Promise<Result<User>> => {
    try {
      const result = await api.createUserOpenApiUsersRegisterPost({
        body: userData,
      });

      if (!result.data) {
        return {
          ok: false,
          error: api.parseError(result.error, "Failed to create user"),
        };
      }

      setUsers(prev => [...prev, result.data]);

      return {
        ok: true,
        data: result.data,
      };
    } catch (error) {
      return {
        ok: false,
        error: api.parseError(error, "Failed to create user"),
      };
    }
  }, []);

  const updateUser = useCallback(async (id: number, userData: UserUpdate): Promise<Result<User>> => {
    try {
      const result = await api.updateUserApiAdminUsersUserIdPut({
        path: {
          user_id: id,
        },
        body: userData,
      });

      if (!result.data) {
        return {
          ok: false,
          error: api.parseError(result.error, "Failed to update user"),
        };
      }

      setUsers(prev => prev.map(u => u.id === id ? result.data : u));

      return {
        ok: true,
        data: result.data,
      };
    } catch (error) {
      return {
        ok: false,
        error: api.parseError(error, "Failed to update user"),
      };
    }
  }, []);

  const deleteUser = useCallback(async (id: number): Promise<Result<undefined>> => {
    try {
      const result = await api.deleteUserApiAdminUsersUserIdDelete({
        path: {
          user_id: id,
        },
      });

      if (result.error) {
        return {
          ok: false,
          error: api.parseError(result.error, "Failed to delete user"),
        };
      }

      setUsers(prev => prev.filter(u => u.id !== id));

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      return {
        ok: false,
        error: api.parseError(error, "Failed to delete user"),
      };
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  return {
    users,
    loading,
    loadError,
    loadUsers,
    createUser,
    updateUser,
    deleteUser,
  };
}
