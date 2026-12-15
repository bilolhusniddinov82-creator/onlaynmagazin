import { useState } from "react";
import { useForm } from "react-hook-form";
import { axiosInstanse } from "../api/axios";
import { Link } from "react-router-dom";
import { useCookies } from "react-cookie";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
import { useStore } from "../store/zustand";
export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [cookies, setCookie, removeCookie] = useCookies(["token"]);
  const navigate = useNavigate();

  const setIsAdmin = useStore((state) => state.setIsAdmin);
  const setIsLogin = useStore((state) => state.setIsLogin);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch("password");

  const onSubmit = async (data) => {
    try {
      console.log(data);

      let response = await axiosInstanse.post("/login", data);
      console.log(response.data);

      let token = response.data.token;

      setCookie("token", token, {
        path: "/",
        maxAge: 60 * 60 * 24,
      });

      let decode = jwtDecode(token);
    
      setIsLogin(true);
      setIsAdmin(decode.role);
      if (decode.role == "admin") {
        navigate("/");
      } else if (decode.role == "user") {
        navigate("/home");
      } else {
        navigate("/");
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#4169f5] p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
        <h1 className="mb-6 text-center text-2xl font-bold text-gray-800">
          Login
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {/* Email */}
          <input
            type="email"
            placeholder="Email"
            {...register("email", {
              required: "Email kiritish shart",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Email noto'g'ri",
              },
            })}
            className="mb-1 w-full rounded border border-gray-300 p-3 outline-none focus:border-blue-500"
          />
          {errors.email && (
            <p className="mb-3 text-sm text-red-500">{errors.email.message}</p>
          )}

          {/* Password */}
          <div className="relative mb-1">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              {...register("password", {
                required: "Password kiritish shart",
                minLength: {
                  value: 6,
                  message: "Password kamida 6 ta belgi bo'lsin",
                },
              })}
              className="w-full rounded border border-gray-300 p-3 pr-16 outline-none focus:border-blue-500"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-sm text-gray-500"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {errors.password && (
            <p className="mb-3 text-sm text-red-500">
              {errors.password.message}
            </p>
          )}

          <button
            type="submit"
            className="mt-4 w-full rounded bg-[#0878d1] py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            SignUp
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link to="/" className="text-blue-600 hover:underline">
            Signup
          </Link>
        </p>
      </div>
    </div>
  );
}
