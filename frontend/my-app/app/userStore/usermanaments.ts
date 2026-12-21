import axios from "axios";
import { create } from "zustand";

type User = {
  _id: string;
  username: string;
  email: string;
  isAdmin: boolean;
  isActive: boolean;
  phone?: string;
  address?: string;
  avatar?: string;
};
export type ManagedUser = User;
export type UserUpdate = Pick<User, "username" | "email" | "phone" | "address" | "isActive">;

type UserManagementStore = {
  users: User[];
  loading: boolean;
  error: string | null;
  getAllUsers: () => Promise<void>;
  getUserById: (id: string) => Promise<User | null>;
  updateUser: (id: string, updates: UserUpdate) => Promise<User>;
  deleteUser: (id: string) => Promise<void>;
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
    ...(typeof user.phone === "string" ? { phone: user.phone } : {}),
    ...(typeof user.address === "string" ? { address: user.address } : {}),
    ...(typeof user.avatar === "string" ? { avatar: user.avatar } : {}),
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

  updateUser: async (id, updates) => {
    const response = await axios.put<{ user: ApiUser }>(
      `http://localhost:8000/api/users/${id}`,
      updates,
      { withCredentials: true }
    );
    const user = normalizeUser(response.data.user);
    set((state) => ({ users: state.users.map((entry) => entry._id === id ? user : entry) }));
    return user;
  },

  deleteUser: async (id) => {
    await axios.delete(`http://localhost:8000/api/users/${id}`, { withCredentials: true });
    set((state) => ({ users: state.users.filter((entry) => entry._id !== id) }));
  },
}));
