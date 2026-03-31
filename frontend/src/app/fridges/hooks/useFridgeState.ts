"use client";

import { useEffect, useState, useRef } from "react";

import { addItemToShelf, addShelf } from "../lib/fridgeUtils";
import type { FridgeItem, Shelf } from "../types/types";
import type { ShelvesInterface } from "../lib/ShelvesInterface";
import { ShelvesModel } from "../lib/ShelvesModel";

const INITIAL_SHELVES: Shelf[] = [
  {
    id: 1,
    type: "fridge",
    items: [],
  },
    {
      id: 2,
      type: "freezer",
      items: [],
    },
];

export function useFridgeState() {
  const [shelves, setShelves] = useState<Shelf[]>(INITIAL_SHELVES);
  const shelvesRef = useRef<ShelvesInterface>(new ShelvesModel());

  useEffect(() => {
    shelvesRef.current.addShelf("fridge");
  }, [shelves]);

  return {
    shelves,
    addShelf: (type: Shelf["type"]) =>
      setShelves((prev) => addShelf(prev, type)),
    addItemToShelf: (shelfId: number, item: FridgeItem) =>
      setShelves((prev) => addItemToShelf(prev, shelfId, item)),
  };
}
