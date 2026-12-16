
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

type UserStore = {
  user: User | null;
  loading: boolean;
  error: string | null;

  signup: (data: any) => Promise<void>;
  login: (data: any) => Promise<void>;
  logout: () => Promise<void>;
};

export const useUserStore = create<UserStore>((set) => ({
  user: JSON.parse(
    typeof window !== "undefined"
      ? localStorage.getItem("user") || "null"
      : "null"
  ),

  loading: false,
  error: null,

  // SIGNUP
  signup: async (data) => {
    set({ loading: true, error: null });

    try {
      await axios.post(
        "http://localhost:8000/api/users/register",
        data
      );

      set({ loading: false });
    } catch (error) {
      set({
        error: axios.isAxiosError(error)
          ? error.response?.data?.message || "Signup failed"
          : "Something went wrong",
        loading: false,
      });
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
        loading: false,
      });
    } catch (error) {
      // Clear the client session even if the server cannot be reached.
      localStorage.removeItem("user");
      set({
        user: null,
        error: axios.isAxiosError(error)
          ? error.response?.data?.message || "Logout failed"
          : "Logout failed",
        loading: false,
      });
    }
  },
}));
