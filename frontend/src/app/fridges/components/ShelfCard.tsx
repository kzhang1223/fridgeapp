"use client";

import { Plus } from "lucide-react";

import type { Shelf } from "../types/types";
import { ItemBadge } from "./ItemBadge";

interface ShelfCardProps {
  shelf: Shelf;
  onAddItem: (id: number) => void;
}

export function ShelfCard({ shelf, onAddItem }: ShelfCardProps) {
  return (
    <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium tracking-wider text-gray-500 uppercase">
          Shelf
        </h3>
        <button
          type="button"
          onClick={() => onAddItem(shelf.id)}
          aria-label="Add item to this shelf"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline"
        >
          <Plus size={20} aria-hidden />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {shelf.items.length === 0 && (
          <span className="text-sm text-gray-400 italic">No items yet.</span>
        )}
        {shelf.items.map((item, idx) => (
          <ItemBadge
            key={`${item.name}-${idx}`}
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
