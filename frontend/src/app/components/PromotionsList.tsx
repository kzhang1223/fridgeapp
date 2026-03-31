"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/api";

interface Promotion {
  id: number;
  label: string;
  discount: number;
  startdate: string;
  enddate: string;
  address: string;
  globalid: number;
}

export default function PromotionsList() {
  const [loading, setLoading] = useState<boolean>(true);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [foodTypes, setFoodTypes] = useState<
    Array<{
      name: string;
      globalid: number;
    }>
  >([]);

  async function loadPromotions(): Promise<Promotion[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/v1/food-promotions`, {
        method: "GET",
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(
          "GET /v1/food-promotions failed:",
          response.status,
          errorText,
        );
        return [];
      }

      const data = (await response.json()) as Promotion[];
      console.log("Promotions loaded:", data);
      return data;
    } catch (error) {
      console.error("Failed to load promotions:", error);
      return [];
    }
  }

  async function getFoodType(): Promise<
    Array<{
      name: string;
      globalid: number;
    }>
  > {
    try {
      const response = await fetch(`${API_BASE_URL}/v1/food-types`, {
        method: "GET",
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("GET /v1/food-types failed:", response.status, errorText);
        return [];
      }

      const data = (await response.json()) as Array<{
        name: string;
        globalid: number;
      }>;
      console.log("Food type loaded:", data);
      return data;
    } catch (error) {
      console.error("Failed to load food type:", error);
      return [];
    }
  }

  function findFoodType(id: number): string {
    let result = "";
    for (const ft of foodTypes) {
      console.log(ft.globalid);
      if (ft.globalid === id) {
        result = ft.name;
      }
    }
    console.log("Food type found: " + result);
    return result;
  }

  useEffect(() => {
    async function init() {
      try {
        const [promotionsData, foodTypeData] = await Promise.all([
          loadPromotions(),
          getFoodType(),
        ]);
        setPromotions(promotionsData);
        setFoodTypes(foodTypeData);
      } finally {
        setLoading(false);
      }
    }
    void init();
  }, []);

  if (loading) {
    return (
      <h2 className="text-center text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
        Loading...
      </h2>
    );
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
        Active Deals
      </h2>

      <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {promotions.map((promotion) => (
          <li
            key={promotion.id}
            className="rounded-xl border border-gray-200 bg-gray-50 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
          >
            {promotion.globalid && (
              <h3 className="text-lg font-semibold text-gray-900">
                {findFoodType(promotion.globalid)}
              </h3>
            )}
            <p className="mt-1 text-sm font-medium text-blue-700">
              {promotion.label}
            </p>
            {promotion.discount && (
              <p className="mt-3 text-sm text-gray-600">
                <span className="font-medium text-gray-700">Discount:</span>{" "}
                {promotion.discount + " off"}
              </p>
            )}
            {promotion.startdate && (
              <p className="mt-2 text-sm text-gray-600">
                <span className="font-medium text-gray-700">Start Date:</span>{" "}
                {promotion.startdate}
              </p>
            )}
            {promotion.enddate && (
              <p className="mt-2 text-sm text-gray-600">
                <span className="font-medium text-gray-700">End Date:</span>{" "}
                {promotion.enddate}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
