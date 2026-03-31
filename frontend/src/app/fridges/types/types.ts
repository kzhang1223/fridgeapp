export interface FridgeItem {
  name: string;
  qty: number;
  exp: string;
}

export interface Shelf {
  id: number;
  type: "fridge" | "freezer";
  items: FridgeItem[];
}

export interface NewItemFormData {
  name: string;
  qty: number;
  exp: string;
}
