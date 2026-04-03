"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/api";

interface Promotion {
  id: number;
  label: string;
  discount: number;
  startdate: string;
  enddate: string;
  storeid: number;
  globalid: number;
}

export default function PromotionsList() {
  const [loading, setLoading] = useState<boolean>(true);
  const [finding, setFinding] = useState<boolean>(false);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [bestPromotions, setBestPromotions] = useState<Promotion[]>([]);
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

  async function handlePromotions() {
    setFinding(true);
    try {
      const getAllResponse = await fetch(
        `${API_BASE_URL}/v1/food-promotions/find/maxDiscount`,
        {
          method: "GET",
        },
      );

      const data = (await getAllResponse.json()) as Array<{
        storeid: number;
        discount: number;
      }>;
      if (!getAllResponse.ok) {
        const errorText = await getAllResponse.text();
        console.error(
          "GET /v1/food-promotions/find/maxDiscount failed:",
          getAllResponse.status,
          errorText,
        );
        return [];
      }

      const fullPromotions: Promotion[] = [];
      for (const tempPromotion of data) {
        for (const allPromotion of promotions) {
          if (
            allPromotion.discount === tempPromotion.discount &&
            allPromotion.storeid === tempPromotion.storeid
          ) {
            fullPromotions.push(allPromotion);
          }
        }
      }

      console.log(fullPromotions);
      setBestPromotions(fullPromotions);
    } finally {
      setFinding(false);
    }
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
      <div className="flex min-h-[40vh] items-center justify-center px-4">
        <h2 className="text-center text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          Loading...
        </h2>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-6xl rounded-3xl border border-gray-200 bg-white p-6 shadow-sm shadow-gray-200/60 sm:p-8 lg:p-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Active Deals
          </h2>
        </div>

        <button
          type="button"
          onClick={handlePromotions}
          disabled={finding}
          className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow disabled:cursor-not-allowed disabled:opacity-70"
        >
          {finding ? "Finding..." : "Show Best Promotions"}
        </button>
      </div>

      <ul className="mb-8 space-y-3 rounded-2xl bg-blue-50/60 p-4 ring-1 ring-blue-100">
        {bestPromotions.map((promotion, index) => (
          <li
            key={`${promotion.storeid}-${promotion.discount}-${index}`}
            className="rounded-xl border border-blue-200 bg-white px-4 py-3 shadow-sm"
          >
            {promotion.globalid && (
              <h3 className="text-base font-semibold text-gray-900 sm:text-lg">
                {findFoodType(promotion.globalid)}
              </h3>
            )}
            <p className="mt-1 text-sm font-medium text-blue-700">
              {promotion.label}
            </p>
            {promotion.discount && (
              <p className="mt-3 text-sm text-gray-600">
                <span className="font-medium text-gray-700">Discount:</span>{" "}
                {promotion.discount + "% off"}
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

      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {promotions.map((promotion) => (
          <li
            key={promotion.id}
            className="rounded-2xl border border-gray-200 bg-gray-50 p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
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
                {promotion.discount + "% off"}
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
