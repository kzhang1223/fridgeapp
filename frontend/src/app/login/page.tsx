"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { LoginRequest } from "./lib/interfaces/LoginRequest";
import { LoginClient } from "./lib/LoginClient";
import type { LoginFormData } from "./types/LoginFormData";
import type { LoginResponse } from "./types/LoginResponse";
import { useRouter } from "next/navigation";

function LoginFeedback({ response }: { response: LoginResponse }) {
  switch (response.status) {
    case "success":
      return (
        <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
          User found. Welcome, {response.user.firstname} (
          {response.user.username}
          ).
        </p>
      );
    case "not_found":
      return (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          User not found.
        </p>
      );
    case "invalid_request":
    case "error":
      return (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          {response.message}
        </p>
      );
    default: {
      return null;
    }
  }
}

export default function LoginPage() {
  const router = useRouter();
  const loginClient = useRef<LoginRequest>(new LoginClient());

  const [formData, setFormData] = useState<LoginFormData>({
    username: "",
  });

  const [loginResponse, setLoginResponse] = useState<LoginResponse | null>(
    null,
  );
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (loginResponse && loginResponse?.status === "success") {
      console.log(loginResponse);
      router.push(`/allContainers?userid=${loginResponse.user.userid}`);
    }
  }, [loginResponse, router]);

  async function handleLogin(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoginResponse(null);
    setMessage(null);

    if (formData.username.trim() === "") {
      setMessage("Please enter a username.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await loginClient.current.login(formData);
      setLoginResponse(result);
    } catch (err) {
      console.error(err);
      setLoginResponse({
        status: "error",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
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
                onChange={(e) => {
                  const username = e.target.value;
                  setFormData({ ...formData, username });
                  if (username.trim() !== "") {
                    setMessage(null);
                  }
                }}
              />
              {message ? (
                <p className="text-sm text-red-600">{message}</p>
              ) : null}
            </div>

            {loginResponse ? <LoginFeedback response={loginResponse} /> : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full cursor-pointer rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Signing in…" : "Login"}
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
