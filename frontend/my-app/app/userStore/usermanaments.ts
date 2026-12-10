import axios from "axios";
import { create } from "zustand";

type User = {
  _id: string;
  Name: string;
  email: string;
  isAdmin: boolean;
  isActive: boolean;
};

type UserManagementStore = {
  users: User[];
  loading: boolean;
  error: string | null;
  getAllUsers: () => Promise<void>;
  getUserById: (id: string) => Promise<User | null>;
};

export const requestUserById = async (id: string): Promise<User> => {
  const response = await axios.get<{ user: User }>(
    `http://localhost:8000/api/users/${id}`,
    { withCredentials: true }
  );

  return response.data.user;
};

export const useUserStore = create<UserManagementStore>((set) => ({
  users: [],
  loading: false,
  error: null,

  getAllUsers: async () => {
    set({ loading: true, error: null });

    try {
      const response = await axios.get<{ users: User[] }>(
        "http://localhost:8000/api/users/all",
        { withCredentials: true }
      );

      set({ users: response.data.users, loading: false });
    } catch (error) {
      set({
        error: axios.isAxiosError(error)
          ? error.response?.data?.message || "Unable to load users"
          : "Something went wrong",
        loading: false,
      });
    }
  },

  getUserById: async (id) => {
    set({ loading: true, error: null });

    try {
      const user = await requestUserById(id);
      set({ loading: false });
      return user;
    } catch (error) {
      set({
        error: axios.isAxiosError(error)
          ? error.response?.data?.message || "Unable to load user"
          : "Something went wrong",
        loading: false,
      });
      return null;
    }
  },
}));
