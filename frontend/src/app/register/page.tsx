"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import BackButton from "../components/BackButton";
import { User } from "./lib/User";
import type { RegisterFormData } from "./types/RegisterFormData";

export default function RegisterPage() {
  const [formData, setFormData] = useState<RegisterFormData>({
    username: "",
    firstName: "",
    lastName: "",
    address: "",
    color: "",
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const user = useRef<User>(new User());

  async function handleRegister(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    const result = await user.current.login(formData);
    if (result.success) {
      setSuccessMessage("Account created successfully!");
      setFormData({
        username: "",
        firstName: "",
        lastName: "",
        address: "",
        color: "",
      });
    } else {
      setErrorMessage(result.error ?? "An unexpected error occurred.");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-sm space-y-6">
        <h1 className="text-center text-2xl font-bold text-gray-800">
          Fridge App
        </h1>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="mb-4 text-lg font-semibold text-gray-700">
            Create an account
          </p>
          <form
            action=""
            onSubmit={handleRegister}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1">
              <label
                htmlFor="username"
                className="text-sm font-medium text-gray-700"
              >
                Username*
              </label>
              <input
                id="username"
                minLength={1}
                maxLength={20}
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
            <div className="flex flex-col gap-1">
              <label
                htmlFor="firstName"
                className="text-sm font-medium text-gray-700"
              >
                First Name*
              </label>
              <input
                id="firstname"
                minLength={1}
                maxLength={20}
                type="text"
                name="firstname"
                placeholder="First Name"
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                value={formData.firstName}
                onChange={(e) =>
                  setFormData({ ...formData, firstName: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="lastName"
                className="text-sm font-medium text-gray-700"
              >
                Last Name*
              </label>
              <input
                id="lastname"
                minLength={1}
                maxLength={20}
                type="text"
                name="lastname"
                placeholder="Last Name"
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                value={formData.lastName}
                onChange={(e) =>
                  setFormData({ ...formData, lastName: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="address"
                className="text-sm font-medium text-gray-700"
              >
                Address*
              </label>
              <input
                id="address"
                minLength={1}
                maxLength={20}
                type="text"
                name="address"
                placeholder="Address"
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="color"
                className="text-sm font-medium text-gray-700"
              >
                Favorite Color
              </label>
              <input
                id="color"
                type="color"
                name="color"
                className="h-10 w-full cursor-pointer rounded-lg border border-gray-300 px-2 py-1"
                value={formData.color}
                onChange={(e) =>
                  setFormData({ ...formData, color: e.target.value })
                }
              />
            </div>
            <button
              type="submit"
              className="w-full cursor-pointer rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
            >
              Register
            </button>
          </form>
          {errorMessage && (
            <p className="mt-3 text-sm font-medium text-red-600">
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p className="mt-3 text-sm font-medium text-green-600">
              {successMessage}
            </p>
          )}
        </div>

        <p className="text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-blue-600 hover:text-blue-700"
          >
            Login
          </Link>
        </p>

        <BackButton />
      </div>
    </div>
  );
}
