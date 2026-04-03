"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/api";

export default function CreateFoodForm() {
  const [foodTypes, setFoodTypes] = useState<string[]>([]);
  const params = useParams();
  const searchParams = useSearchParams();
  const shelfid = Number(params.shelfid);
  const containerid = Number(searchParams.get("containerid"));
  const [loading, setLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  async function loadFoodTypes(): Promise<string[]> {
    const getAllResponse = await fetch(`${API_BASE_URL}/v1/food-types`, {
      method: "GET",
    });

    const data = (await getAllResponse.json()) as Array<{
      name: string;
      globalid: number;
    }>;
    if (!getAllResponse.ok) {
      const errorText = await getAllResponse.text();
      console.error(
        "GET /v1/food-types failed:",
        getAllResponse.status,
        errorText,
      );
      return [];
    } else {
      console.log(data);
    }

    const foods: string[] = [];
    data.forEach((food) => {
      foods.push(food.name);
    });

    return foods;
  }

  useEffect(() => {
    async function init() {
      const types = await loadFoodTypes();
      setFoodTypes(types);
    }
    void init();
  }, []);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatusMessage(null);
    setStatusError(null);

    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const datePutIn = (form.elements.namedItem("datePutIn") as HTMLInputElement)
      .value;
    const expirationDate = (
      form.elements.namedItem("expirationDate") as HTMLInputElement
    ).value;
    const isshared = (form.elements.namedItem("is-shared") as HTMLInputElement)
      .checked;
    const quantity = (form.elements.namedItem("quantity") as HTMLInputElement)
      .value;
    const foodType = (form.elements.namedItem("foodType") as HTMLSelectElement)
      .value;

    if (
      name == "" ||
      datePutIn == "" ||
      foodType == "blank" ||
      expirationDate == ""
    ) {
      setStatusError(
        "Missing Name, Date Put In, Food Type or Expiration Date.",
      );
      return;
    }
    if (!Number.isInteger(shelfid) || shelfid <= 0) {
      setStatusError("Invalid shelf selected.");
      return;
    }
    if (!Number.isInteger(containerid) || containerid <= 0) {
      setStatusError("Invalid container selected.");
      return;
    }

    setLoading(true);
    const body: Record<string, unknown> = {
      expirationdate: null,
      spoiled: null,
      isshared: null,
      name: name,
      quantity: null,
      globalid: 1,
      shelfid: shelfid,
      containerid: containerid,
      dateputin: datePutIn,
    };

    if (expirationDate !== "") {
      body.expirationdate = expirationDate;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const expDate = new Date(expirationDate);
      expDate.setHours(0, 0, 0, 0);

      body.spoiled = expDate < today;
    }
    if (isshared !== null) {
      body.isshared = isshared;
    }
    if (quantity !== null) {
      body.quantity = Number(quantity);
    }

    try {
      const getResponse = await fetch(
        `${API_BASE_URL}/v1/food-types/${foodType}`,
        {
          method: "GET",
        },
      );
      const data = (await getResponse.json()) as Array<{ globalid: number }>;

      if (!getResponse.ok) {
        setStatusError("Unable to get selected food type.");
        return;
      }

      const foodTypeData = data[0]?.globalid;
      if (!foodTypeData) {
        setStatusError("Selected food type is invalid.");
        return;
      }
      body.globalid = foodTypeData;
    } catch {
      setStatusError("Error while getting food type.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/v1/food`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      let payload: {
        error?: string;
        message?: string;
        foodid?: number;
      } | null = null;
      try {
        payload = (await response.json()) as {
          error?: string;
          message?: string;
          foodid?: number;
        };
      } catch {
        payload = null;
      }

      if (!response.ok || payload?.error || !payload?.foodid) {
        setStatusError(payload?.error ?? "Failed to save food.");
        return;
      }

      form.reset();
      setStatusMessage("Food saved.");
    } catch {
      setStatusError("Network error while saving food.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <form onSubmit={handleSave} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Name*</span>
          <label htmlFor="rename-food-type-id" className="sr-only">
            Name*
          </label>
          <input
            id="create-food-name"
            minLength={1}
            maxLength={20}
            type="text"
            name="name"
            placeholder="Name for your food"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Date Put In*</span>
          <label htmlFor="date-put-in" className="sr-only">
            Date Put In*
          </label>
          <input
            id="date-put-in"
            type="date"
            name="datePutIn"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Expiration Date*</span>
          <label htmlFor="expiration-date" className="sr-only">
            Expiration Date*
          </label>
          <input
            id="expiration-date"
            type="date"
            name="expirationDate"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />
        </div>
        <div className="flex flex-row items-center gap-8">
          <div className="flex min-h-[42px] flex-row items-center gap-2">
            <label
              htmlFor="is-shared"
              className="cursor-pointer text-gray-700 select-none"
            >
              Is Shared
            </label>
            <input
              id="is-shared"
              type="checkbox"
              name="is-shared"
              className="h-5 w-5 rounded border border-gray-300 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>
          <div className="flex min-h-[42px] flex-row items-center gap-2">
            <label
              htmlFor="quantity"
              className="cursor-pointer text-gray-700 select-none"
            >
              Quantity
            </label>
            <input
              id="quantity"
              type="number"
              name="quantity"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Food Type*</span>
          <select
            name="foodType"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            <option key="blank" value="blank">
              Choose a Food Type
            </option>
            {foodTypes.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Saving..." : "Save"}
        </button>
        {statusError && <p className="text-sm text-red-600">{statusError}</p>}
        {statusMessage && (
          <p className="text-sm text-green-700">{statusMessage}</p>
        )}
        {loading && <p className="text-sm text-gray-600">Saving details...</p>}
      </form>
    </div>
  );
}
