"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { API_BASE_URL } from "../../lib/api";
import type { Shelf } from "../types/types";
import { ShelfCard } from "./ShelfCard";

interface ShelfSectionProps {
  title: string;
  shelves: Shelf[];
  containerid: number;
  userid: number;
  onShelfChanged: () => void;
}

export function ShelfSection({
  title,
  shelves,
  containerid,
  userid,
  onShelfChanged,
}: ShelfSectionProps) {
  const [isAdding, setIsAdding] = useState(false);

  async function handleAddShelf(): Promise<void> {
    setIsAdding(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/v1/users/${userid}/containers/${containerid}/shelves`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ shelfsize: 10, isshared: false }),
        },
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error(
          `POST /v1/users/${userid}/containers/${containerid}/shelves failed:`,
          response.status,
          errorText,
        );
        return;
      }

      onShelfChanged();
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="mb-4 border-b border-gray-200 pb-2 text-xl font-semibold text-gray-700">
        {title}
      </h2>
      <div className="space-y-4">
        {shelves.map((shelf) => (
          <ShelfCard
            key={shelf.id}
            shelf={shelf}
            containerid={containerid}
            onDelete={onShelfChanged}
          />
        ))}
        <button
          type="button"
          onClick={() => void handleAddShelf()}
          disabled={isAdding}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 py-3 font-medium text-gray-500 transition-colors hover:border-blue-400 hover:text-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus size={20} />
          {isAdding ? "Adding..." : `Add ${title} Shelf`}
        </button>
      </div>
    </section>
  );
}
