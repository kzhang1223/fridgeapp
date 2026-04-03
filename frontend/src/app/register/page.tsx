"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { User } from "./lib/User";
import type { RegisterFormData } from "./types/RegisterFormData";
import { API_BASE_URL } from "../lib/api";
import { useRouter, useSearchParams } from "next/navigation";
import BackButton from "../components/BackButton";

function isBlank(value: string): boolean {
    return value.trim() === "";
  }

export default function RegisterPage() {
    const [error, setError] = useState<string | null>(null);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [statusError, setStatusError] = useState<string | null>(null);
  const [formData, setFormData] = useState<RegisterFormData>({
    username: "",
    firstName: "",
    lastName: "",
    address: "",
    color: "",
  });

  const user = useRef<User>(new User());

  async function handleRegister(e: React.SubmitEvent<HTMLFormElement>) {
    
    e.preventDefault();
    
    setError(null);
    const form = e.currentTarget;
    const username = (form.elements.namedItem("username") as HTMLInputElement).value;
    const firstname = (form.elements.namedItem("firstname") as HTMLInputElement).value;
    const lastname = (form.elements.namedItem("lastname") as HTMLInputElement).value;
    const address = (form.elements.namedItem("address") as HTMLInputElement).value;
    const color = (form.elements.namedItem("color") as HTMLInputElement).value;
    
    if (isBlank(username)) {
        window.alert("Username is required.");
        return;
      }

      if (isBlank(firstname)) {
        window.alert("Username is required.");
        return;
      }

      if (isBlank(lastname)) {
        window.alert("Lastname is required.");
        return;
      }

      if (isBlank(address)) {
        window.alert("Address is required.");
        return;
      }
      console.log("SUBMIT CLICKED");
      const body: Record<string, unknown> = {
        username: username,
        firstName: firstname,
        lastName: lastname,
        address: address,
        color: color,
      };

      try {

        const response = await fetch(`${API_BASE_URL}/v1/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        const getResponse = await fetch(
            `${API_BASE_URL}/v1/users/${username}`,
            {
              method: "GET",
            },
          );
        if (!response.ok) {
            if (response.status == 409) {
            window.alert("Username already taken.");
            } else {
            window.alert("Network error while saving user.");
            }
            return;
        }
    
          form.reset();
         window.alert("User saved. Go back to login page");
  }catch {
    setStatusError("Network error while saving user.");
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
