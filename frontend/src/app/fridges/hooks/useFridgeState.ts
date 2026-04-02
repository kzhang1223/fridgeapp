"use client";

import { useEffect, useState } from "react";

import { API_BASE_URL } from "@/app/lib/api";
import type { Shelf, ShelfApiRow } from "../types/types";

export function useFridgeState(containerid: number) {
  const [shelves, setShelves] = useState<Shelf[]>([]);
  const [isLoadingShelves, setIsLoadingShelves] = useState(false);
  const [shelvesError, setShelvesError] = useState<string | null>(null);

  useEffect(() => {
    if (!Number.isInteger(containerid) || containerid <= 0) {
      setShelves([]);
      setShelvesError(null);
      setIsLoadingShelves(false);
      return;
    }

    async function loadShelves(): Promise<void> {
      setIsLoadingShelves(true);
      setShelvesError(null);

      try {
        const response = await fetch(
          `${API_BASE_URL}/v1/fridge/${containerid}/shelves`,
          { method: "GET" },
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `GET /v1/fridge/${containerid}/shelves failed (${response.status}): ${errorText}`,
          );
        }

        const apiShelves = (await response.json()) as ShelfApiRow[];

        const shelves = apiShelves.map((shelf) => ({
          id: shelf.shelfid,
        }));

        setShelves(shelves);
      } catch (error) {
        setShelvesError(
          error instanceof Error ? error.message : "Unable to load shelves",
        );
      } finally {
        setIsLoadingShelves(false);
      }
    }

    void loadShelves();
  }, [containerid]);

  return {
    shelves,
    isLoadingShelves,
    shelvesError,
  };
}
