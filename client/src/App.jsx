
import React, { useEffect, useState } from "react";

import SignUp from "./auth/SignUp";
import Login from "./auth/Login";

import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { useStore } from "./store/zustand";

import Home from "./pages/Home";
import Admin from "./admin/Admin";

import { useCookies } from "react-cookie";
import { jwtDecode } from "jwt-decode";

import { ToastContainer } from "react-toastify";

export default function App() {
  const setIsAdmin = useStore((state) => state.setIsAdmin);
  const setIsLogin = useStore((state) => state.setIsLogin);

  const isLogin = useStore((state) => state.isLogin);
  const isAdmin = useStore((state) => state.isAdmin);

  const [cookies, setCookie, removeCookie] = useCookies(["token"]);

  const [authReady, setAuthReady] = useState(false);

  // CHECK TOKEN
  useEffect(() => {
    if (!cookies.token) {
      setIsLogin(false);
      setIsAdmin(null);
      setAuthReady(true);
      return;
    }

    try {
      const decode = jwtDecode(cookies.token);

      // TOKEN EXPIRATION CHECK
      if (decode.exp && decode.exp * 1000 < Date.now()) {
        removeCookie("token", { path: "/" });
        setIsLogin(false);
        setIsAdmin(null);
        setAuthReady(true);
        return;
      }

      setIsLogin(true);
      setIsAdmin(decode.role);

      setAuthReady(true);

    } catch (err) {
      removeCookie("token", { path: "/" });

      setIsLogin(false);
      setIsAdmin(null);

      setAuthReady(true);

      console.log("Token xatosi:", err);
    }
  }, [cookies.token]);

  // WAIT AUTH CHECK
  if (!authReady) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <ToastContainer />

      <Routes>
        {!isLogin ? (
          <>
            <Route path="/" element={<SignUp />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </>
        ) : isAdmin === "admin" ? (
          <Route path="/*" element={<Admin />} />
        ) : isAdmin === "user" ? (
          <>
            <Route path="/home" element={<Home />} />
            <Route
              path="*"
              element={<Navigate to="/home" replace />}
            />
          </>
        ) : (
          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />
        )}
      </Routes>
    </>
  );
}
