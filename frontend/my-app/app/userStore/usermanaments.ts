import axios from "axios";
import { create } from "zustand";

type User = {
  _id: string;
  username: string;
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

type ApiUser = Partial<User> & { Name?: string };

function normalizeUser(user: ApiUser): User {
  const email = typeof user.email === "string" ? user.email : "";
  const username = typeof user.username === "string" && user.username.trim()
    ? user.username.trim()
    : typeof user.Name === "string" && user.Name.trim()
      ? user.Name.trim()
      : email.split("@")[0] || "User";

  return {
    _id: typeof user._id === "string" ? user._id : "",
    username,
    email,
    isAdmin: user.isAdmin === true,
    isActive: user.isActive !== false,
  };
}

export const requestUserById = async (id: string): Promise<User> => {
  const response = await axios.get<{ user: ApiUser }>(
    `http://localhost:8000/api/users/${id}`,
    { withCredentials: true }
  );

  return normalizeUser(response.data.user);
};

export const useUserStore = create<UserManagementStore>((set) => ({
  users: [],
  loading: false,
  error: null,

  getAllUsers: async () => {
    set({ loading: true, error: null });

    try {
      const response = await axios.get<{ users: ApiUser[] }>(
        "http://localhost:8000/api/users/all",
        { withCredentials: true }
      );

      set({ users: response.data.users.map(normalizeUser), loading: false });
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
