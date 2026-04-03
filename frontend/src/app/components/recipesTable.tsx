"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, type Recipe } from "../lib/api";

export default function FoodTypeTable() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [buttonMap, setButtonMap] = useState(
    new Map([
      ["recipeid", true],
      ["mealtype", true],
      ["name", true],
      ["preptime", true],
      ["howmanyitfeeds", true],
    ]),
  );

  const selectedColumns = [];
  const getButtonClass = (key: string) =>
    `rounded-lg px-5 py-2 text-sm font-medium transition-all duration-200 ${
      buttonMap.get(key)
        ? "bg-blue-600 text-white shadow hover:bg-blue-700"
        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
    }`;

  for (const [key, value] of buttonMap) {
    if (value) {
      selectedColumns.push(key);
    }
  }
  let url: string;
  if (selectedColumns.length == 0) {
    url = `${API_BASE_URL}/v1/recipes?columns[]`;
  } else {
    url =
      `${API_BASE_URL}/v1/recipes?` +
      selectedColumns.map((col) => `columns[]=${col}`).join("&");
  }

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(url);
      const data: Recipe[] = (await res.json()) as Recipe[];
      setRecipes(data);
    } finally {
      setLoading(false);
    }
  }, [buttonMap]);

  useEffect(() => {
    void fetchRecipes();
  }, [fetchRecipes]);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-lg font-semibold text-gray-700">All Recipes Table</p>
        <button
          onClick={() => {
            const newMap = new Map(buttonMap);
            newMap.set("recipeid", true);
            newMap.set("mealtype", true);
            newMap.set("name", true);
            newMap.set("preptime", true);
            newMap.set("howmanyitfeeds", true);
            setButtonMap(newMap);
          }}
          disabled={loading}
          className="rounded-lg border border-gray-300 px-4 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
        >
          {loading ? "Loading…" : "Reset"}
        </button>
      </div>
      <div
        className="mt-6 flex justify-center bg-white p-6"
        style={{ gap: "20px" }}
      >
        <button
          type="button"
          onClick={() => {
            const newMap = new Map(buttonMap);
            newMap.set("recipeid", !buttonMap.get("recipeid"));
            setButtonMap(newMap);
          }}
          className={getButtonClass("recipeid")}
        >
          RecipeID
        </button>
        <button
          type="button"
          onClick={() => {
            const newMap = new Map(buttonMap);
            newMap.set("mealtype", !buttonMap.get("mealtype"));
            setButtonMap(newMap);
          }}
          className={getButtonClass("mealtype")}
        >
          MealType
        </button>
        <button
          type="button"
          onClick={() => {
            const newMap = new Map(buttonMap);
            newMap.set("name", !buttonMap.get("name"));
            setButtonMap(newMap);
          }}
          className={getButtonClass("name")}
        >
          Name
        </button>
        <button
          type="button"
          onClick={() => {
            const newMap = new Map(buttonMap);
            newMap.set("preptime", !buttonMap.get("preptime"));
            setButtonMap(newMap);
          }}
          className={getButtonClass("preptime")}
          >
          PrepTime
        </button>
        <button
          type="button"
          onClick={() => {
            const newMap = new Map(buttonMap);
            newMap.set("howmanyitfeeds", !buttonMap.get("howmanyitfeeds"));
            setButtonMap(newMap);
          }}
          className={getButtonClass("howmanyitfeeds")}
        >
          HowManyItFeeds
        </button>
      </div>

      <table className="min-w-full overflow-hidden rounded-2xl bg-white text-sm shadow">
        <thead className="bg-gray-50 text-xs tracking-wide text-gray-600 uppercase">
          <tr>
            {buttonMap.get("recipeid") && (
              <th className="px-4 py-3 text-left">Recipe ID</th>
            )}
            {buttonMap.get("mealtype") && (
              <th className="px-4 py-3 text-left">Meal Type</th>
            )}
            {buttonMap.get("name") && (
              <th className="px-4 py-3 text-left">Name</th>
            )}
            {buttonMap.get("preptime") && (
              <th className="px-4 py-3 text-left">Prep Time</th>
            )}
            {buttonMap.get("howmanyitfeeds") && (
              <th className="px-4 py-3 text-left">Feeds</th>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100 text-gray-700">
          {recipes.map((ft) => (
            <tr
              key={ft.recipeid}
              className="transition-colors hover:bg-gray-50"
            >
              {buttonMap.get("recipeid") && (
                <td className="px-4 py-3">{ft.recipeid ?? "-"}</td>
              )}
              {buttonMap.get("mealtype") && (
                <td className="px-4 py-3">{ft.mealtype ?? "-"}</td>
              )}
              {buttonMap.get("name") && (
                <td className="px-4 py-3 font-medium text-gray-900">
                  {ft.name ?? "-"}
                </td>
              )}
              {buttonMap.get("preptime") && (
                <td className="px-4 py-3">{ft.preptime ?? "-"}</td>
              )}
              {buttonMap.get("howmanyitfeeds") && (
                <td className="px-4 py-3">{ft.howmanyitfeeds ?? "-"}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
