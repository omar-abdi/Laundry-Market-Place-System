
import { create } from "zustand";
import axios from "axios";

type User = {
  _id: string;
  Name: string;
  email: string;
  password : string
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
  user: null,
  loading: false,
  error: null,

  signup: async (data) => {
    set({ loading: true, error: null });

    try {
      const response = await axios.post("http://localhost:8000/api/users/register", data);

      set({
        user: response.data.user,
        loading: false,
      });
    } catch (error) {
      set({
        error: axios.isAxiosError(error)
          ? error.response?.data?.message || "Signup failed"
          : "Something went wrong",
        loading: false,
      });
    }
  },

  login: async (data) => {
    set({ loading: true, error: null });

    try {
      const response = await axios.post(
        "http://localhost:8000/api/users/login",
        data,
        { withCredentials: true }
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

  logout: async () => {
    set({ loading: true, error: null });

    try {
      await axios.post("/api/users/logout");

      set({
        user: null,
        loading: false,
      });
    } catch (error) {
      set({
        error: axios.isAxiosError(error)
          ? error.response?.data?.message || "Logout failed"
          : "Something went wrong",
        loading: false,
      });
    }
  },
}));
