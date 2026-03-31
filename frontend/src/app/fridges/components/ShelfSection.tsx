"use client";

import { Plus } from "lucide-react";

import type { Shelf } from "../types/types";
import { ShelfCard } from "./ShelfCard";

interface ShelfSectionProps {
  title: string;
  type: Shelf["type"];
  shelves: Shelf[];
  onAddShelf: (type: Shelf["type"]) => void;
  onAddItem: (id: number) => void;
}

export function ShelfSection({
  title,
  type,
  shelves,
  onAddShelf,
  onAddItem,
}: ShelfSectionProps) {
  const filteredShelves = shelves.filter((shelf) => shelf.type === type);

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="mb-4 border-b border-gray-200 pb-2 text-xl font-semibold text-gray-700">
        {title}
      </h2>
      <div className="space-y-4">
        {filteredShelves.map((shelf) => (
          <ShelfCard key={shelf.id} shelf={shelf} onAddItem={onAddItem} />
        ))}
        <button
          onClick={() => onAddShelf(type)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 py-3 font-medium text-gray-500 transition-colors hover:border-blue-400 hover:text-blue-500"
        >
          <Plus size={20} />
          Add {title} Shelf
        </button>
      </div>
    </section>
  );
}
