"use client";

import { ChefHat, CircleDollarSign } from "lucide-react";

export function QuickActionsList() {
  return (
    <div className="flex w-full flex-col items-center gap-4 md:items-start">
      <h2 className="mb-2 w-full text-center text-lg font-semibold text-gray-800 md:text-left">
        Quick Actions
      </h2>

      <button className="flex w-full items-center justify-center gap-3 rounded-lg bg-blue-50 p-3 font-medium text-blue-700 transition-colors hover:bg-blue-100 md:justify-start">
        <ChefHat size={24} />
        <span>Recipes</span>
      </button>

      <button className="flex w-full items-center justify-center gap-3 rounded-lg bg-green-50 p-3 font-medium text-green-700 transition-colors hover:bg-green-100 md:justify-start">
        <CircleDollarSign size={24} />
        <span>Promotions</span>
      </button>
    </div>
  );
}
