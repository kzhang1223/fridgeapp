"use client";

import { Plus, X } from "lucide-react";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "../../lib/api";
import type { Food, FridgeItem, Shelf } from "../types/types";
import { ItemBadge } from "./ItemBadge";

interface ShelfCardProps {
  shelf: Shelf;
  containerid: number;
  onDelete: () => void;
}

export function ShelfCard({ shelf, containerid, onDelete }: ShelfCardProps) {
  const router = useRouter();
  const [shelfItems, setShelfItems] = useState<FridgeItem[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete(): Promise<void> {
    setIsDeleting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/v1/shelf`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shelfid: shelf.id }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(
          `DELETE /v1/shelf (shelfid=${shelf.id}) failed:`,
          response.status,
          errorText,
        );
        return;
      }

      onDelete();
    } finally {
      setIsDeleting(false);
    }
  }

  const loadItems = useCallback(async (): Promise<FridgeItem[]> => {
    const foodOnShelfResponse = await fetch(
      `${API_BASE_URL}/v1/food/shelf/` + shelf.id,
      {
        method: "GET",
      },
    );
    const data = (await foodOnShelfResponse.json()) as FridgeItem[];

    if (!foodOnShelfResponse.ok) {
      const errorText = await foodOnShelfResponse.text();
      console.error(
        "GET /v1/food/shelf/" + shelf.id,
        foodOnShelfResponse.status,
        errorText,
      );
      return [];
    } else {
      console.log(data);
    }

    return data;
  }, [shelf.id]);

  async function resetShelf() {
    const itemsData = await loadItems();
    setShelfItems(itemsData);
  }

  async function handleDateSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const shelfDate: string = (
      form.elements.namedItem("shelfDate") as HTMLInputElement
    ).value;

    if (!shelfDate) return;

    console.log(shelfDate);

    const response = await fetch(`${API_BASE_URL}/v1/query/food/` + shelfDate, {
      method: "GET",
    });

    const data = (await response.json()) as Food[];
    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        "GET /v1/query/food/" + shelfDate + " failed:",
        response.status,
        errorText,
      );
      return;
    } else {
      console.log(data);
    }

    const fridgeVersionData: FridgeItem[] = data.map((item) => ({
      foodid: item.foodid,
      name: item.name,
      quantity: item.quantity,
    }));

    console.log(fridgeVersionData);

    const tempItems: FridgeItem[] = [];
    const allowedIds = new Set(fridgeVersionData.map((item) => item.foodid));
    shelfItems.forEach((item: FridgeItem) => {
      if (allowedIds.has(item.foodid)) {
        tempItems.push(item);
      }
    });

    setShelfItems(tempItems);
    form.reset();
  }

  useEffect(() => {
    async function init() {
      const itemsData = await loadItems();
      setShelfItems(itemsData);
    }
    void init();
  }, [loadItems]);

  return (
    <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium tracking-wider text-gray-500 uppercase">
          Shelf
        </h3>
        <form
          onSubmit={handleDateSubmit}
          className="mb-4 flex flex-wrap items-end gap-3"
        >
          <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
            Find Food That Will Expire By This Date
            <input
              type="date"
              name="shelfDate"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </label>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
            >
              Find
            </button>
            <button
              type="button"
              onClick={resetShelf}
              className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
            >
              Reset
            </button>
          </div>
        </form>
        <button
          type="button"
          onClick={() => void handleDelete()}
          disabled={isDeleting || shelfItems.length > 0}
          title={
            shelfItems.length > 0
              ? "Remove all food from this shelf before deleting it"
              : "Delete this shelf"
          }
          aria-label="Delete this shelf"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-500 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:outline disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X size={20} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() =>
            router.push(`/create-food/${shelf.id}?containerid=${containerid}`)
          }
          aria-label="Add item to this shelf"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline"
        >
          <Plus size={20} aria-hidden />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {shelfItems.length === 0 && (
          <span className="text-sm text-gray-400 italic">No items yet.</span>
        )}
        {shelfItems.map((item) => (
          <ItemBadge key={`${item.name}-${item.foodid}`} item={item} />
        ))}
      </div>
    </div>
  );
}
