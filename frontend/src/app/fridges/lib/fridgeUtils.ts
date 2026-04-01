import type { FridgeItem, NewItemFormData, Shelf } from "../types/types";

export function addShelf(shelves: Shelf[], type: Shelf["type"]): Shelf[] {
  return [...shelves, { id: Date.now(), type, items: [] }];
}

export function addItemToShelf(
  shelves: Shelf[],
  shelfId: number,
  item: FridgeItem,
): Shelf[] {
  return shelves.map((shelf) =>
    shelf.id === shelfId ? { ...shelf, items: [...shelf.items, item] } : shelf,
  );
}

export function createNewItemFormData(): NewItemFormData {
  return { name: "", dateputin: "", expirationDate: "", isshared: false, quantity: 1, foodType: "" };
}
