
import { create } from "zustand";

export const useStore = create((set) => ({
  isLogin: false,
  setIsLogin: (val) => set(() => ({ isLogin: val })),
  isAdmin: "user",
  setIsAdmin: (val) => set(() => ({ isAdmin: val })),
}));
