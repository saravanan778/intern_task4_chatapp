import { create } from "zustand";
import api from "../api/axios";

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem("token") || null,
  loading: false,
  error: null,

  login: async (email, password) => {
    try {
      set({ loading: true, error: null });
      const res = await api.post("/auth/login", { email, password });
      const userData = { _id: res.data._id, username: res.data.username, email: res.data.email };
      localStorage.setItem("token", res.data.token);
      set({ user: userData, token: res.data.token, loading: false });
      return { success: true };
    } catch (err) {
      const error = err.response?.data?.message || "Login failed. Please try again.";
      set({ error, loading: false });
      return { success: false, error };
    }
  },

  register: async (username, email, password) => {
    try {
      set({ loading: true, error: null });
      const res = await api.post("/auth/register", {
        username,
        email,
        password,
      });
      const userData = { _id: res.data._id, username: res.data.username, email: res.data.email };
      localStorage.setItem("token", res.data.token);
      set({ user: userData, token: res.data.token, loading: false });
      return { success: true };
    } catch (err) {
      const error = err.response?.data?.message || "Registration failed. Please try again.";
      set({ error, loading: false });
      return { success: false, error };
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null });
  },
}));

export default useAuthStore;