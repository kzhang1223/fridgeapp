"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import type { LoginFormData } from "./types/LoginFormData";
import type { LoginRequest } from "./lib/interfaces/LoginRequest";
import { LoginClient } from "./lib/LoginClient";

export default function LoginPage() {
  const loginClient = useRef<LoginRequest>(new LoginClient());

  const [formData, setFormData] = useState<LoginFormData>({
    username: "",
  });

  async function handleLogin(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await loginClient.current.login(formData);
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-sm space-y-6">
        <h1 className="text-center text-2xl font-bold text-gray-800">
          Fridge App
        </h1>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="mb-4 text-lg font-semibold text-gray-700">Login</p>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="username"
                className="text-sm font-medium text-gray-700"
              >
                Username
              </label>
              <input
                id="username"
                type="text"
                name="username"
                placeholder="Username"
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                value={formData.username}
                onChange={(e) =>
                  setFormData({ ...formData, username: e.target.value })
                }
              />
            </div>
            <button
              type="submit"
              className="w-full cursor-pointer rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
            >
              Login
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-gray-600">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-blue-600 hover:text-blue-700"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
