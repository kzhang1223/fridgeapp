"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/api";

interface Food {
  name: string;
  dateputin: string;
  expirationdate: string;
  isshared: boolean;
  quantity: number;
  globalid: number;
  spoiled: boolean;
  shelfid: number;
  containerid: number;
}

export default function ViewFoodForm({ id }: { id?: string }) {
  const router = useRouter();
  const [foodTypes, setFoodTypes] = useState<
    Array<{ name: string; globalid: number }>
  >([]);
  const [storeNames, setStoreNames] = useState<string[]>([]);
  const [foodTypeData, setFoodTypeData] = useState<string>("");
  const [foodData, setFoodData] = useState<Food>({
    name: "",
    dateputin: "",
    expirationdate: "",
    isshared: false,
    quantity: 0,
    globalid: 0,
    spoiled: false,
    shelfid: 0,
    containerid: 0,
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  async function loadFoodTypeData(id: number): Promise<string> {
    const getAllResponse = await fetch(
      `${API_BASE_URL}/v1/food-types/id/` + id,
      {
        method: "GET",
      },
    );

    const data = (await getAllResponse.json()) as string[];
    if (!getAllResponse.ok) {
      const errorText = await getAllResponse.text();
      console.error(
        "GET /v1/food-types/id/" + id + "failed:",
        getAllResponse.status,
        errorText,
      );
      return "";
    } else {
      console.log(data);
    }

    return data[0] ?? "";
  }

  async function loadFood(): Promise<Food[]> {
    const getAllResponse = await fetch(`${API_BASE_URL}/v1/food/` + id, {
      method: "GET",
    });

    const data = (await getAllResponse.json()) as Food[];
    if (!getAllResponse.ok) {
      const errorText = await getAllResponse.text();
      console.error(
        "GET /v1/food/" + id + "failed:",
        getAllResponse.status,
        errorText,
      );
      return [];
    } else {
      console.log(data);
    }

    return data;
  }

  async function loadStoreNames(globalid: number): Promise<string[]> {
    const getAllResponse = await fetch(
      `${API_BASE_URL}/v1/stores/foodtype/` + globalid,
      {
        method: "GET",
      },
    );

    const data = (await getAllResponse.json()) as Array<{
      storeid: number;
      name: string;
    }>;
    if (!getAllResponse.ok) {
      const errorText = await getAllResponse.text();
      console.error(
        "GET /v1/stores/foodtype" + globalid + "failed:",
        getAllResponse.status,
        errorText,
      );
      return [];
    } else {
      console.log(data);
    }

    const stores: string[] = [];
    data.forEach((store) => {
      if (store.name) stores.push(store.name);
    });

    return stores;
  }

  async function loadFoodTypes(): Promise<
    Array<{ name: string; globalid: number }>
  > {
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

    return data;
  }

  useEffect(() => {
    async function init() {
      setLoading(true);
      try {
        const types = await loadFoodTypes();
        setFoodTypes(types);
        const food = await loadFood();
        if (food.length > 0) {
          const data = food[0];
          setFoodData(
            data ?? {
              name: "",
              dateputin: "",
              expirationdate: "",
              isshared: false,
              quantity: 0,
              globalid: 0,
              spoiled: false,
              shelfid: 0,
              containerid: 0,
            },
          );
          const selectedTypeName =
            types.find((type) => type.globalid === data?.globalid)?.name ??
            (await loadFoodTypeData(food[0]?.globalid ?? 0));
          setFoodTypeData(selectedTypeName);
          console.log("food type " + selectedTypeName);
          const stores = await loadStoreNames(data?.globalid ?? 0);
          setStoreNames(stores);
        }
      } finally {
        setLoading(false);
      }
    }
    void init();
  }, []);

  async function handleSaveUpdate(e: React.FormEvent<HTMLFormElement>) {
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
    if (
      name == "" ||
      datePutIn == "" ||
      foodType == "blank" ||
      expirationDate == ""
    ) {
      window.confirm("Missing Name, Date Put In, Food Type or Expiration Date");
      return;
    }

    setSaving(true);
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

    try {
      const response = await fetch(`${API_BASE_URL}/v1/food/` + id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        return;
      } else {
        console.log(
          "PATCH /v1/food/" + id + "succeeded:",
          response.status,
          body,
        );
        return;
      }
    } finally {
      window.confirm("Food Saved!");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 text-sm font-medium text-gray-600">
          Loading food...
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-red-600">
        {foodData.spoiled ? "Spoiled!" : ""}
      </h2>
      <form onSubmit={handleSaveUpdate} className="flex flex-col gap-4">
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
            value={foodData.name}
            onChange={(e) =>
              setFoodData((prev) => ({ ...prev, name: e.target.value }))
            }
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
            value={foodData.dateputin}
            onChange={(e) =>
              setFoodData((prev) => ({ ...prev, dateputin: e.target.value }))
            }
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
            value={foodData.expirationdate}
            onChange={(e) =>
              setFoodData((prev) => ({
                ...prev,
                expirationdate: e.target.value,
              }))
            }
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />
        </div>
        <div className="flex flex-row items-center gap-8">
          <div className="flex min-h-10.5 flex-row items-center gap-2">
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
              checked={foodData.isshared}
              onChange={(e) =>
                setFoodData((prev) => ({ ...prev, isshared: e.target.checked }))
              }
              className="h-5 w-5 rounded border border-gray-300 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>
          <div className="flex min-h-10.5 flex-row items-center gap-2">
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
              value={foodData.quantity}
              onChange={(e) =>
                setFoodData((prev) => ({
                  ...prev,
                  quantity: Number(e.target.value),
                }))
              }
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Food Type*</span>
          <select
            name="foodType"
            value={foodTypeData}
            onChange={(e) => setFoodTypeData(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            {foodTypes.map((type) => (
              <option key={type.globalid} value={type.name}>
                {type.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-2 rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        {saving && <p className="text-sm text-gray-600">Saving details...</p>}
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
          View All Stores
        </button>
      </div>
    </div>
  );
}
