"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, type Recipe } from "../lib/api";

export default function FoodTypeTable() {
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [col, selectedColumns] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchRecipes = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/v1/recipes`);
            const data: Recipe[] = await res.json() as Recipe[];
            setRecipes(data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchRecipes();
    }, [fetchRecipes]);

    return (
        
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

            <div className="mb-4 flex items-center justify-between">
                <p className="text-lg font-semibold text-gray-700">All Recipes Table</p>
                <button
                    onClick={() => fetchRecipes()}
                    disabled={loading}
                    className="rounded-lg border border-gray-300 px-4 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
                >
                    {loading ? "Loading…" : "Refresh"}
                </button>
                
            </div>
            <div className="mt-6 flex justify-center bg-white p-6 " style={{ gap: "20px" }}>
        <button
          type="button"
          onClick={() => fetchRecipes(10)}
          className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          RecipeID
        </button>
        <button
          type="button"
          onClick={() => fetchRecipes(2)}
          className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          MealType
        </button>
        <button
          type="button"
          onClick={() => fetchRecipes(0)}
          className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          Name
        </button>
        <button
          type="button"
          onClick={() => fetchRecipes(0)}
          className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          PrepTime
        </button>
        <button
          type="button"
          onClick={() => fetchRecipes(0)}
          className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          HowManyItFeeds
        </button>
        </div>

            <table className="w-full text-left text-sm">
                <thead>
                    <tr className="border-b border-gray-200">
                        <th className="pb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                            Recipe ID
                        </th>
                        <th className="pb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                            MealType
                        </th>
                        <th className="pb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                            Name
                        </th>
                        <th className="pb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                            PrepTime
                        </th>
                        <th className="pb-3 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                            HowManyItFeeds
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                    {recipes.map((ft) => (
                        <tr key={ft.recipeid}>
                            <td className="py-2">{ft.recipeid}</td>
                            <td className="py-2">{ft.mealtype}</td>
                            <td className="py-2">{ft.name}</td>
                            <td className="py-2">{ft.preptime}</td>
                            <td className="py-2">{ft.howmanyitfeeds}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}