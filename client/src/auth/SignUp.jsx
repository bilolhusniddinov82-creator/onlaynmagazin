
import { useState } from "react";
import { useForm } from "react-hook-form";
import { axiosInstanse } from "../api/axios";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../store/zustand";
import { useCookies } from "react-cookie";

export default function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const navigate = useNavigate();
  const [cookies, setCookie] = useCookies(["token"]);

  const { setIsLogin } = useStore();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch("password");

  const onSubmit = async (data) => {
    try {
      // Confirm password backendga yuborilmaydi
      const { confirmPassword, ...userData } = data;

      const response = await axiosInstanse.post(
        "/signup",
        userData
      );

      console.log(response.data);

      // Tokenni cookie ga saqlash
      setCookie("token", response.data.token, {
        path: "/",
        maxAge: 7 * 24 * 60 * 60,
      });

      // Login holatini yangilash
      setIsLogin(true);

      // Home page ga o'tish
      navigate("/", { replace: true });

    } catch (err) {
      console.log(err);

      if (err.response?.status === 409) {
        alert("Bu email allaqachon ro'yxatdan o'tgan!");
      } else {
        alert(
          err.response?.data?.message ||
          "Ro'yxatdan o'tishda xatolik yuz berdi!"
        );
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#4169f5] p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">

        <h1 className="mb-6 text-center text-2xl font-bold text-gray-800">
          SignUp
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>

          {/* Name */}
          <input
            type="text"
            placeholder="Name"
            {...register("name", {
              required: "Name kiritish shart",
              minLength: {
                value: 2,
                message: "Name kamida 2 ta harf bo'lsin",
              },
            })}
            className="mb-1 w-full rounded border border-gray-300 p-3 outline-none focus:border-blue-500"
          />

          {errors.name && (
            <p className="mb-3 text-sm text-red-500">
              {errors.name.message}
            </p>
          )}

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
            <p className="mb-3 text-sm text-red-500">
              {errors.email.message}
            </p>
          )}

          {/* Age */}
          <input
            type="number"
            placeholder="Age"
            {...register("age", {
              required: "Yoshingizni kiriting",
              valueAsNumber: true,
              min: {
                value: 1,
                message: "Yosh kamida 1 bo'lishi kerak",
              },
              max: {
                value: 120,
                message: "Yosh 120 dan oshmasligi kerak",
              },
            })}
            className="mb-1 w-full rounded border border-gray-300 p-3 outline-none focus:border-blue-500"
          />

          {errors.age && (
            <p className="mb-3 text-sm text-red-500">
              {errors.age.message}
            </p>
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

          {/* Confirm Password */}
          <div className="relative mb-1 mt-3">
            <input
              type={showConfirm ? "text" : "password"}
              placeholder="Confirm Password"
              {...register("confirmPassword", {
                required: "Passwordni qayta kiriting",
                validate: (value) =>
                  value === password || "Password mos kelmadi",
              })}
              className="w-full rounded border border-gray-300 p-3 pr-16 outline-none focus:border-blue-500"
            />

            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-3 text-sm text-gray-500"
            >
              {showConfirm ? "Hide" : "Show"}
            </button>
          </div>

          {errors.confirmPassword && (
            <p className="mb-3 text-sm text-red-500">
              {errors.confirmPassword.message}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="mt-4 w-full rounded bg-[#0878d1] py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            SignUp
          </button>

        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-blue-600 hover:underline"
          >
            Login
          </Link>
        </p>

      </div>
    </div>
  );
}
