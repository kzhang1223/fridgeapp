"use client";

import { API_BASE_URL } from "../lib/api";

export default function InputIDForm() {
  async function handleInput(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const userID = (form.elements.namedItem("userID") as HTMLInputElement)
      .value;
    const params = new URLSearchParams({ userID: userID });

    await fetch(`${API_BASE_URL}/v1/users?${params}`, {
      method: "GET",
    });
    // TODO should add user to shelf

    form.reset();
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <p className="mb-4 text-lg font-semibold text-gray-700">
        Add User to Current Fridge/Freezer
      </p>
      <form onSubmit={handleInput} className="flex gap-3">
        <label htmlFor="input-id" className="sr-only">
          Food Type Id
        </label>
        <input
          id="input"
          type="text"
          name="username"
          placeholder="Input existing username"
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-red-400 focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-lg bg-red-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600"
        >
          Submit
        </button>
      </form>
    </div>
  );
}
