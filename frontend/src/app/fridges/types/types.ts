export interface FridgeItem {
  foodid: number;
  name: string;
  quantity: number;
}

export interface Shelf {
  id: number;
  type: "fridge" | "freezer";
  items: FridgeItem[];
}

export interface NewItemFormData {
  foodid: number;
  name: string;
  dateputin: string;
  expirationDate: string;
  isshared: boolean;
  quantity: number;
  foodType: string;
}
