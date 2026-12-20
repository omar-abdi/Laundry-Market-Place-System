
import { create } from "zustand";
import axios from "axios";

type User = {
  _id?: string;
  username: string;
  email: string;
  phone?: string;
  address?: string;
  gender?: "male" | "female" | "other";
  avatar?: string;
  isAdmin: boolean;
};

type SignupData = Pick<User, "username" | "email"> & {
  password: string;
  phone?: string;
  address?: string;
  gender?: User["gender"];
};

type LoginData = Pick<User, "email"> & {
  password: string;
};

type ProfileData = Partial<
  Pick<User, "username" | "email" | "phone" | "address" | "gender" | "avatar">
>;

type UserStore = {
  user: User | null;
  hasHydrated: boolean;
  loading: boolean;
  error: string | null;
  hydrateUser: () => void;
  signup: (data: SignupData) => Promise<boolean>;
  login: (data: LoginData) => Promise<void>;
  updateCurrentUser: (data: ProfileData) => Promise<User>;
  updateProfile: (data: ProfileData) => Promise<User>;
  logout: () => Promise<void>;
};

const API = "http://localhost:8000/api";

// localStorage browser-ka oo keliya ayuu ka jiraa; server render-ka waa in laga ilaaliyo.
function saveUserLocally(user: User) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem("user", JSON.stringify(user));
  }
}

// Ka saar xogta user-ka marka browser-ku jiro, SSR-na waxba ha samayn.
function clearLocalUser() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem("user");
  }
}

export const useUserStore = create<UserStore>((set, get) => ({
  user: null,
  hasHydrated: false,
  loading: false,
  error: null,

  hydrateUser: () => {
    // localStorage lama heli karo inta server-ku bogga render-gareynayo.
    if (typeof window === "undefined") return;

    try {
      const savedUser = window.localStorage.getItem("user");

      set({
        user: savedUser ? JSON.parse(savedUser) : null,
        hasHydrated: true,
      });
    } catch {
      clearLocalUser();
      set({ user: null, hasHydrated: true });
    }
  },

  signup: async (data) => {
    set({ loading: true, error: null });

    try {
      await axios.post(`${API}/users/register`, data);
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

  login: async (data) => {
    set({ loading: true, error: null });

    try {
      const response = await axios.post(
        `${API}/users/login`,
        data,
        { withCredentials: true }
      );

      const user = response.data.user;

      saveUserLocally(user);

      set({
        user,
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

  updateCurrentUser: async (data) => {
    set({ loading: true, error: null });

    try {
      const response = await axios.put(
        `${API}/auth/me`,
        data,
        { withCredentials: true }
      );

      const user = response.data.user;

      saveUserLocally(user);
      set({ user, loading: false });

      return user;
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || "Profile update failed"
        : "Profile update failed";

      set({ error: message, loading: false });
      throw new Error(message);
    }
  },

  // get() wuxuu adeegsadaa isla update-ka isaga oo aan store-ka si toos ah isu tixraacin.
  updateProfile: (data) => get().updateCurrentUser(data),

  logout: async () => {
    set({ loading: true, error: null });

    try {
      await axios.post(
        `${API}/users/logout`,
        {},
        { withCredentials: true }
      );
    } finally {
      clearLocalUser();

      set({
        user: null,
        hasHydrated: true,
        loading: false,
      });
    }
  },
}));
