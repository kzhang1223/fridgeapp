"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, type Recipe } from "../lib/api";

export default function AllRecipesList() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [counting, setCounting] = useState(false);
  const [count, setCount] = useState(0);
  const [mealType, setMealType] = useState("");

  const fetchRecipes = useCallback(async (filterPrepTime: number) => {
    setLoading(true);
    let url;
    if (filterPrepTime == 10) {
      url = `${API_BASE_URL}/v1/recipes?preptimelt=10`;
    } else if (filterPrepTime == 2) {
      url = `${API_BASE_URL}/v1/recipes?mealtype=Breakfast`; 
    } else if (filterPrepTime == 3) {
      url = `${API_BASE_URL}/v1/recipes?mealtype=Lunch`;
    } else if (filterPrepTime == 4) {
      url = `${API_BASE_URL}/v1/recipes?mealtype=Dinner`;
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

  async function handleBreakfast() {
    setMealType("Breakfast");
    await fetchRecipes(2);
    await countMealType("Breakfast");
  }

  async function handleLunch() {
    setMealType("Lunch");
    await fetchRecipes(3);
    await countMealType("Lunch");
  }

  async function handleDinner() {
    setMealType("Dinner");
    await fetchRecipes(4);
    await countMealType("Dinner");
  }

  async function handleQuick() {
    setMealType("");
    await fetchRecipes(10);
  }

  async function handleReset() {
    setMealType("");
    await fetchRecipes(0);
  }

  async function countMealType(mealType: string) {
    setCounting(true);
    try {
      const getAllResponse = await fetch(
        `${API_BASE_URL}/v1/recipes/mealtype/` + mealType,
        {
          method: "GET",
        },
      );

      const data = (await getAllResponse.json()) as Array<{
        mealtype: string;
        count: number;
      }>;
      if (!getAllResponse.ok) {
        const errorText = await getAllResponse.text();
        console.error(
          "GET /v1/recipes/mealtype/" + mealType + " failed:",
          getAllResponse.status,
          errorText,
        );
        return [];
      }

      console.log(data);
      setCount(data[0]?.count ?? 0);
    } finally {
      setCounting(false);
    }
  }

  useEffect(() => {
    void fetchRecipes(0);
  }, [fetchRecipes]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-6 text-center text-2xl font-bold text-gray-800">
        Recipes
      </h1>
      {!loading && mealType !== "" ? (
        <p className="mb-4 text-center text-sm font-medium text-gray-700">
          {mealType} Recipes:{" "}
          <span className="font-semibold text-gray-900">{count}</span>
        </p>
      ) : counting ? (
        <p className="mb-4 text-center text-sm text-gray-400">Counting...</p>
      ) : (
        <p></p>
      )}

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
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex justify-center" style={{ gap: "20px" }}>
        <button
          type="button"
          onClick={handleQuick}
          className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          Quick
        </button>
        <button
          type="button"
          onClick={handleBreakfast}
          className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          Breakfast
        </button>
        <button
          type="button"
          onClick={handleLunch}
          className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          Lunch
        </button>
        <button
          type="button"
          onClick={handleDinner}
          className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          Dinner
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg bg-red-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
