
import { create } from "zustand";
import axios from "axios";

// User information
type User = {
  _id: string;
  name: string;
  email: string;
};

// Signup data
type SignupData = {
  name: string;
  email: string;
  password: string;
};

// Login data
type LoginData = {
  email: string;
  password: string;
};

// API response
type AuthResponse = {
  user: User;
  message?: string;
};

// User Store
type UserStore = {
  user: User | null;
  error: string | null;
  loading: boolean;

  signup: (data: SignupData) => Promise<void>;
  login: (data: LoginData) => Promise<void>;
  logout: () => Promise<void>;
};

// Axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export const useUserStore = create<UserStore>((set) => ({

  user: null,
  error: null,
  loading: false,

  // SIGNUP
  signup: async (data) => {
    set({ loading: true, error: null });

    try {
      const response = await api.post<AuthResponse>(
        "/api/signup",
        data
      );

      set({
        user: response.data.user,
        loading: false,
      });

    } catch (error) {
      set({
        error: axios.isAxiosError(error)
          ? error.response?.data?.message || error.message
          : "Signup failed",
        loading: false,
      });
    }
  },

  // LOGIN
  login: async (data) => {
    set({ loading: true, error: null });

    try {
      const response = await api.post<AuthResponse>(
        "/api/login",
        data
      );

      set({
        user: response.data.user,
        loading: false,
      });

    } catch (error) {
      set({
        error: axios.isAxiosError(error)
          ? error.response?.data?.message || error.message
          : "Login failed",
        loading: false,
      });
    }
  },

  // LOGOUT
  logout: async () => {
    set({ loading: true, error: null });

    try {
      await api.post("/api/logout");

      set({
        user: null,
        loading: false,
      });

    } catch (error) {
      set({
        user: null,
        error: axios.isAxiosError(error)
          ? error.response?.data?.message || error.message
          : "Logout failed",
        loading: false,
      });
    }
  },

}));
