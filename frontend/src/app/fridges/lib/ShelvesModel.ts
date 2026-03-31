import type { Shelf, FridgeItem } from "../types/types";
import type { ShelvesInterface } from "./ShelvesInterface";

export class ShelvesModel implements ShelvesInterface {

    private shelves: Shelf[];
    
    public constructor() {

        this.shelves = [];
    }
    
    public addShelf(type: Shelf["type"]): boolean {
        return true;
    }
    public addItemToShelf(shelfId: number, item: FridgeItem): boolean {
        return true;
    }
    public getShelves(): Shelf[] {
        return [];
    }
    public getItemsOnShelves(): Shelf[] {
        return [];
    }

}