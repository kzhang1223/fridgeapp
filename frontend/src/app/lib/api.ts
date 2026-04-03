export const API_BASE_URL = "http://localhost:8000/api";

export type FoodType = {
  globalid: number;
  name: string;
  category: string;
  isperishable: boolean;
};

export type Container = {
    containerid: number;
    url: string;
    name: string;
    datelastcleaned: Date;
    temperature: number;
    containertype: string;
  };
  
  export type Recipe = {
    recipeid: number;
    mealtype: string;
    name: string;
    preptime: number;
    howmanyitfeeds: number;
  };

export type User = {
  userid: number;
  color: string;
  username: string;
  firstname: string;
  lastname: string;
  address: string;
};

export type CreateFridgeInput = {
  name: string;
  temperature: number;
  datelastcleaned?: string;
  lastdatewaterfilterswapped?: string;
};

export type CreateFreezerInput = {
  name: string;
  temperature: number;
  datelastcleaned?: string;
};

export type CreateContainerRequest = {
  fridge: CreateFridgeInput;
  freezer?: CreateFreezerInput | null;
};
