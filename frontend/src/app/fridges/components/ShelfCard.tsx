"use client";

import { Plus } from "lucide-react";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../lib/api";
import type { FridgeItem, Shelf } from "../types/types";
import { ItemBadge } from "./ItemBadge";

interface ShelfCardProps {
  shelf: Shelf;
  //   onAddItem: (id: number) => void;
}

export function ShelfCard({ shelf }: ShelfCardProps) {
  const router = useRouter();
  const [items, setItems] = useState<FridgeItem[]>([]);

  async function loadItems(): Promise<FridgeItem[]> {
    const getAllResponse = await fetch(
      `${API_BASE_URL}/v1/food/shelf/` + shelf.id,
      {
        method: "GET",
      },
    );

    const data = (await getAllResponse.json()) as FridgeItem[];
    if (!getAllResponse.ok) {
      const errorText = await getAllResponse.text();
      console.error(
        "GET /v1/food/shelf/" + shelf.id,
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
      const itemsData = await loadItems();
      setItems(itemsData);
    }
    void init();
  }, []);

  return (
    <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium tracking-wider text-gray-500 uppercase">
          Shelf
        </h3>
        <button
          type="button"
          onClick={() => router.push("/create-food/" + shelf.id)}
          aria-label="Add item to this shelf"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline"
        >
          <Plus size={20} aria-hidden />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.length === 0 && (
          <span className="text-sm text-gray-400 italic">No items yet.</span>
        )}
        {items.map((item) => (
          <ItemBadge
            key={`${item.name}-${item.foodid}`}
            item={item}
            onClick={() => {
              console.log("clicked");
            }}
          />
        ))}
      </div>
    </div>
  );
}
