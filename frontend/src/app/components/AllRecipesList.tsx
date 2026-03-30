"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, type FoodType } from "../lib/api"; // TODO: update to Recipes

export default function AllRecipesList() {
  const [recipes, setRecipes] = useState<FoodType[]>([]); // TODO: update to Recipes
  const [loading, setLoading] = useState(false);

  const fetchRecipes = useCallback(async (filterPrepTime: number) => {
    setLoading(true);
    let url;
    if (filterPrepTime == 10) {
        url = `${API_BASE_URL}/v1/food-types`;//TODO update w/ wtv we use for <10 filter
    } else if (2) {
        url = `${API_BASE_URL}/v1/food-types`;//TODO update w/ wtv we use for mealtype filter
    }  else {
        url = `${API_BASE_URL}/v1/food-types`;// TODO: replace with recipes list
    }
    
    try {
      const res = await fetch(url); 
      const data = (await res.json()) as FoodType[]; // TODO: update to Recipes
      setRecipes(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRecipes(0);
  }, [fetchRecipes]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">
        Recipes
      </h1>

      {loading ? (
        <p className="text-center text-gray-500">Loading recipes...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {recipes.map((recipe) => (
            <div
              key={recipe.globalid}
              className="bg-white rounded-2xl shadow p-4 hover:shadow-md transition-shadow cursor-pointer"
            >
              <h2 className="text-lg font-semibold text-gray-700">{recipe.name}</h2>
            </div>
          ))}
        </div>
      )}

        <div className="flex justify-center mt-6" style = {{gap: "20px"}}> 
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
          MealType
        </button>
        <button
          type="button"
          onClick={() => fetchRecipes(0)}
          className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          Reset
        </button>
        </div>
    </div>

    
  );
}