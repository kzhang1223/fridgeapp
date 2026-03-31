import type { FridgeItem, Shelf } from "../types/types";

export interface ShelvesInterface {
    addShelf: (type: Shelf["type"]) => boolean;
    addItemToShelf: (shelfId: number, item: FridgeItem) => boolean;
    getShelves: () => Shelf[];
    getItemsOnShelves: () => Shelf[];
    
}