"use client";

import { API_BASE_URL } from "../lib/api";

export default function RenameFoodTypeForm() {
    async function handleRename(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = e.currentTarget;
        const foodID = (form.elements.namedItem("foodID") as HTMLInputElement).value;
        const newFoodName = (form.elements.namedItem("newFoodName") as HTMLInputElement).value;
        const params = new URLSearchParams({ name: newFoodName, globalid: foodID });

        await fetch(`${API_BASE_URL}/food-types?${params}`, {
            method: "PATCH",
            body: "",
        });

        form.reset();
    }

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="mb-4 text-lg font-semibold text-gray-700">
                Rename an existing Food Type
            </p>
            <form onSubmit={handleRename} className="flex gap-3">
                <label htmlFor="rename-food-type-id" className="sr-only">
                    Global ID
                </label>
                <input
                    id="rename-food-type-id"
                    type="text"
                    name="foodID"
                    placeholder="Global ID (i.e. '9')"
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                />
                <label htmlFor="rename-food-type-name" className="sr-only">
                    New Name
                </label>
                <input
                    id="rename-food-type-name"
                    type="text"
                    name="newFoodName"
                    placeholder="New name (i.e. 'Bananas')"
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                />
                <button
                    type="submit"
                    className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
                >
                    Rename
                </button>
            </form>
        </div>
    );
}
