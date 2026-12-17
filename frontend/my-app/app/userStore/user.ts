
import { create } from "zustand";
import axios from "axios";

type User = {
  _id?: string;
  username: string;
  email: string;
  phone?: string;
  address?: string;
  gender?: "male" | "female" | "other";
  isAdmin: boolean;
};

type SignupData = Pick<User, "username" | "email"> & {
  password: string;
  phone?: string;
  address?: string;
  gender?: User["gender"];
};

type LoginData = Pick<User, "email"> & { password: string };

type UserStore = {
  user: User | null;
  hasHydrated: boolean;
  loading: boolean;
  error: string | null;

  hydrateUser: () => void;
  signup: (data: SignupData) => Promise<boolean>;
  login: (data: LoginData) => Promise<void>;
  updateProfile: (data: Partial<Pick<User, "username" | "email" | "phone" | "address" | "gender">>) => Promise<User>;
  logout: () => Promise<void>;
};

export const useUserStore = create<UserStore>((set) => ({
  // Server iyo browser labaduba user madhan ayay ku bilaabaan si HTML-koodu isugu ekaado.
  user: null,
  hasHydrated: false,

  loading: false,
  error: null,

  // Browser-ka ayaa localStorage akhriya kaddib marka render-kii hore dhammaado.
  hydrateUser: () => {
    if (typeof window === "undefined") return;

    try {
      const savedUser = localStorage.getItem("user");
      set({
        user: savedUser ? JSON.parse(savedUser) as User : null,
        hasHydrated: true,
      });
    } catch {
      localStorage.removeItem("user");
      set({ user: null, hasHydrated: true });
    }
  },

  // SIGNUP
  signup: async (data) => {
    set({ loading: true, error: null });

    try {
      await axios.post(
        "http://localhost:8000/api/users/register",
        data
      );

      set({ loading: false });
      return true;
    } catch (error) {
      set({
        error: axios.isAxiosError(error)
          ? error.response?.data?.message || "Signup failed"
          : "Something went wrong",
        loading: false,
      });
      return false;
    }
  },

  updateProfile: async (data) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.put(
        "http://localhost:8000/api/auth/me",
        data,
        { withCredentials: true }
      );
      const updatedUser = response.data.user as User;
      localStorage.setItem("user", JSON.stringify(updatedUser));
      set({ user: updatedUser, loading: false });
      return updatedUser;
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || "Profile update failed"
        : "Profile update failed";
      set({ error: message, loading: false });
      throw new Error(message);
    }
  },

  // LOGIN
  login: async (data) => {
    set({ loading: true, error: null });

    try {
      const response = await axios.post(
        "http://localhost:8000/api/users/login",
        data,
        { withCredentials: true }
      );

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      set({
        user: response.data.user,
        hasHydrated: true,
        loading: false,
      });
    } catch (error) {
      set({
        error: axios.isAxiosError(error)
          ? error.response?.data?.message || "Login failed"
          : "Something went wrong",
        loading: false,
      });
    }
  },

  // LOGOUT
  logout: async () => {
    set({ loading: true, error: null });

    try {
      await axios.post(
        "http://localhost:8000/api/users/logout",
        {},
        { withCredentials: true }
      );

      localStorage.removeItem("user");

      set({
        user: null,
        hasHydrated: true,
        loading: false,
      });
    } catch (error) {
      // Clear the client session even if the server cannot be reached.
      localStorage.removeItem("user");
      set({
        user: null,
        hasHydrated: true,
        error: axios.isAxiosError(error)
          ? error.response?.data?.message || "Logout failed"
          : "Logout failed",
        loading: false,
      });
    }
  },
}));
