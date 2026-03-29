"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/api";

export default function ViewFoodForm() {
  const router = useRouter();
  const [foodTypes, setFoodTypes] = useState<string[]>([]);
  const [storeNames, setStoreNames] = useState<string[]>([]);

  async function loadStoreNames(): Promise<string[]> {
    const getAllResponse = await fetch(`${API_BASE_URL}/v1/stores`, {
      method: "GET",
    });

    const data = (await getAllResponse.json()) as Array<{ name: string }>;
    if (!getAllResponse.ok) {
      const errorText = await getAllResponse.text();
      console.error("GET /v1/stores failed:", getAllResponse.status, errorText);
      return [];
    } else {
      console.log(data);
    }

    const stores: string[] = [];
    data.forEach((store) => {
      stores.push(store.name);
    });

    return stores;
  }

  async function loadFoodTypes(): Promise<string[]> {
    const getAllResponse = await fetch(`${API_BASE_URL}/v1/food-types`, {
      method: "GET",
    });

    const data = (await getAllResponse.json()) as Array<{ name: string }>;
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
      const stores = await loadStoreNames();
      setStoreNames(stores);
    }
    void init();
  }, []);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;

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
    const body: Record<string, unknown> = {
      expirationdate: null,
      spoiled: null,
      isshared: null,
      name: name,
      quantity: null,
      globalid: 1,
      shelfid: 1,
      containerid: 1,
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

    const getResponse = await fetch(
      `${API_BASE_URL}/v1/food-types/${foodType}`,
      {
        method: "GET",
      },
    );

    const data = (await getResponse.json()) as Array<{ globalid: number }>;
    let errorText = "";
    if (!getResponse.ok) {
      errorText = await getResponse.text();
      console.error(
        "GET /v1/food-types/${foodType} failed:",
        getResponse.status,
        errorText,
      );
    } else {
      console.log(
        "GET /v1/food-types/${foodType} succeeded:",
        getResponse.status,
        data,
      );
      const foodTypeData = data[0]?.globalid;
      body.globalid = foodTypeData;
    }

    const response = await fetch(`${API_BASE_URL}/v1/food`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    form.reset();

    if (!response.ok) {
      return;
    } else {
      console.log("POST /v1/food succeeded:", response.status, body);
      return;
    }
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <form onSubmit={handleSave} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Name</span>
          <label htmlFor="rename-food-type-id" className="sr-only">
            Name
          </label>
          <input
            id="create-food-name"
            type="text"
            name="name"
            placeholder="Name for your food"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Date Put In</span>
          <label htmlFor="date-put-in" className="sr-only">
            Date Put In
          </label>
          <input
            id="date-put-in"
            type="date"
            name="datePutIn"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Expiration Date</span>
          <label htmlFor="expiration-date" className="sr-only">
            Expiration Date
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
          <span className="mb-1 text-gray-700">Food Type</span>
          <select
            name="foodType"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            {foodTypes.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="mt-2 rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          Save
        </button>
      </form>
      <div className="mt-8 border-t border-gray-200 pt-6">
        <h4 className="text-lg font-semibold text-gray-900">
          Where to Buy This Item
        </h4>
        <p className="mt-1 text-sm text-gray-600">Click for more details</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {storeNames.map((name) => (
            <li key={name}>
              <p className="font-semibold text-gray-900">{name}</p>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => router.push(`/view-food/stores`)}
          className="mt-4 w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-left text-sm font-medium text-gray-800 transition-colors hover:bg-blue-50 hover:text-blue-700 focus:ring-2 focus:ring-blue-400 focus:outline-none"
        >
          View More Details
        </button>
      </div>
    </div>
  );
}
