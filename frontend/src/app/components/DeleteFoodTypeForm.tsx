"use client";

import { API_BASE_URL } from "../lib/api";

export default function DeleteFoodTypeForm() {
    async function handleDelete(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = e.currentTarget;
        const foodID = (form.elements.namedItem("foodID") as HTMLInputElement).value;
        const params = new URLSearchParams({ globalid: foodID });

        await fetch(`${API_BASE_URL}/food-types?${params}`, {
            method: "DELETE",
        });

        form.reset();
    }

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="mb-4 text-lg font-semibold text-gray-700">
                Delete an existing Food Type
            </p>
            <form onSubmit={handleDelete} className="flex gap-3">
                <label htmlFor="delete-food-type" className="sr-only">
                    Food Type Id
                </label>
                <input
                    id="delete-food-type"
                    type="text"
                    name="foodID"
                    placeholder="Global ID (i.e. '9')"
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-red-400 focus:outline-none"
                />
                <button
                    type="submit"
                    className="rounded-lg bg-red-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600"
                >
                    Delete
                </button>
            </form>
        </div>
    );
}
