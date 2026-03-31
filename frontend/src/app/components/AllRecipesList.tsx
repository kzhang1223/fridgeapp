"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, type Recipe } from "../lib/api";

export default function AllRecipesList() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchRecipes = useCallback(async (filterPrepTime: number) => {
    setLoading(true);
    let url;
    if (filterPrepTime == 10) {
      url = `${API_BASE_URL}/v1/food-types`; //TODO update w/ wtv we use for <10 filter
    } else if (filterPrepTime == 2) {
      url = `${API_BASE_URL}/v1/food-types`; //TODO update w/ wtv we use for mealtype filter
    } else {
      url = `${API_BASE_URL}/v1/recipes`;
    }


    try {
      const res = await fetch(url);
      const data = (await res.json()) as Recipe[];
      setRecipes(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRecipes(0);
  }, [fetchRecipes]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-6 text-center text-2xl font-bold text-gray-800">
        Recipes
      </h1>

      {loading ? (
        <p className="text-center text-gray-500">Loading recipes...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {recipes.map((recipe) => (
            <div
              key={recipe.recipeid}
              className="cursor-pointer rounded-2xl bg-white p-4 shadow transition-shadow hover:shadow-md"
            >
              <h2 className="text-lg font-semibold text-gray-700">
                {recipe.name}
              </h2>
              <h2 className="text-lg font-semibold text-gray-700">
                {recipe.name}
              </h2>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex justify-center" style={{ gap: "20px" }}>
      <div className="mt-6 flex justify-center" style={{ gap: "20px" }}>
        <button
          type="button"
          onClick={() => fetchRecipes(10)}
          className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          Quick
        </button>
        <button
          type="button"
          onClick={() => fetchRecipes(2)}
          className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          Breakfast
        </button>
        <button
          type="button"
          onClick={() => fetchRecipes(0)}
          className="rounded-lg bg-red-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
