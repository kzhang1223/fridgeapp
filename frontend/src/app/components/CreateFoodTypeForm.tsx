"use client";

import { API_BASE_URL } from "../lib/api";

export default function CreateFoodTypeForm() {
    async function handleCreate(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = e.currentTarget;
        const foodName = (form.elements.namedItem("foodName") as HTMLInputElement)
            .value;
        const foodID = (form.elements.namedItem("foodID") as HTMLInputElement).value;
        const params = new URLSearchParams({ name: foodName, globalid: foodID });

        await fetch(`${API_BASE_URL}/food-types?${params}`, {
            method: "POST",
            body: "",
        });

        form.reset();
    }

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="mb-4 text-lg font-semibold text-gray-700">
                Create a new Food Type
            </p>
            <form onSubmit={handleCreate} className="flex gap-3">
                <label htmlFor="create-food-type" className="sr-only">
                    Food Type
                </label>
                <input
                    id="create-food-type-name"
                    type="text"
                    name="foodName"
                    placeholder="Food Name (i.e. 'Apples')"
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                />
                <label htmlFor="create-food-type" className="sr-only">
                    Food Type
                </label>
                <input
                    id="create-food-type-id"
                    type="text"
                    name="foodID"
                    placeholder="Food ID (i.e. '9')"
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-green-400 focus:outline-none"
                />
                <button
                    type="submit"
                    className="rounded-lg bg-green-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-green-600"
                >
                    Create
                </button>
            </form>
        </div>
    );
}
