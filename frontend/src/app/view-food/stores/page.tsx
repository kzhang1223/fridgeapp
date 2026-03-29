"use client";

import { useEffect, useState } from "react";
import BackButton from "../../components/BackToFridgeButton";
import { API_BASE_URL } from "../../lib/api";

interface Store {
  id: number;
  name: string;
  address?: string;
  phone?: string;
  hours?: string;
}

export default function StorePage() {
  const [stores, setStores] = useState<Store[]>([]);

  async function loadStores(): Promise<Store[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/v1/stores`, {
        method: "GET",
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("GET /v1/stores failed:", response.status, errorText);
        return [];
      }

      const data = (await response.json()) as Store[];
      console.log("Stores loaded:", data);
      return data;
    } catch (error) {
      console.error("Failed to load stores:", error);
      return [];
    }
  }

  useEffect(() => {
    async function init() {
      const storesData = await loadStores();
      setStores(storesData);
    }
    void init();
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-green-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl rounded-2xl border border-gray-200 bg-white p-8 shadow-lg">
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
          All Stores
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          View location details and hours for available stores.
        </p>

        {
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stores.map((store) => (
              <li
                key={store.id}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-shadow"
              >
                <h2 className="text-lg font-semibold text-gray-900">
                  {store.name}
                </h2>
                {store.address && (
                  <p className="mt-3 text-sm text-gray-600">
                    <span className="font-medium text-gray-700">Address:</span>{" "}
                    {store.address}
                  </p>
                )}
                {store.phone && (
                  <p className="mt-2 text-sm text-gray-600">
                    <span className="font-medium text-gray-700">Phone:</span>{" "}
                    {store.phone}
                  </p>
                )}
                {store.hours && (
                  <p className="mt-2 text-sm text-gray-600">
                    <span className="font-medium text-gray-700">Hours:</span>{" "}
                    {store.hours}
                  </p>
                )}
              </li>
            ))}
          </ul>
        }

        <div className="mt-8 flex justify-center">
          <BackButton />
        </div>
      </div>
    </main>
  );
}
