"use client";

import { Plus } from "lucide-react";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "../../lib/api";
import type { Shelf } from "../types/types";
import { ShelfCard } from "./ShelfCard";

interface ShelfSectionProps {
  title: string;
  type: Shelf["type"];
  shelves: Shelf[];
  onAddShelf: (type: Shelf["type"]) => void;
}

export function ShelfSection({
  title,
  type,
  shelves,
  onAddShelf,
}: ShelfSectionProps) {
  const filteredShelves = shelves.filter((shelf) => shelf.type === type);
  const [foodTypes, setFoodTypes] = useState<
    Array<{ name: string; globalid: number }>
  >([]);
  const [counting, setCounting] = useState<boolean>(false);
  const [containerid, setContainerID] = useState<number>(0);
  const [foodTypeCount, setFoodTypeCount] = useState<number>(0);

  async function loadContainerID(): Promise<number> {
    const shelfid = shelves.at(0)?.id ?? 0;
    if (shelfid == 0) {
      return 0;
    }

    const getResponse = await fetch(`${API_BASE_URL}/v1/shelf/` + shelfid, {
      method: "GET",
    });

    const data = (await getResponse.json()) as Array<{
      shelfid: number;
      containerid: number;
      shelfsize: number;
      datelastcleaned: string;
      isshared: boolean;
    }>;
    if (!getResponse.ok) {
      const errorText = await getResponse.text();
      console.error(
        "GET /v1/shelf/" + shelfid + " failed:",
        getResponse.status,
        errorText,
      );
      return 0;
    } else {
      console.log(data);
      const containerID = data[0]?.containerid ?? 0;
      console.log(containerID);
      return containerID;
    }
  }

  async function loadFoodTypes(): Promise<
    Array<{ name: string; globalid: number }>
  > {
    const getAllResponse = await fetch(`${API_BASE_URL}/v1/food-types`, {
      method: "GET",
    });

    const data = (await getAllResponse.json()) as Array<{
      name: string;
      globalid: number;
    }>;
    if (!getAllResponse.ok) {
      const errorText = await getAllResponse.text();
      console.error(
        "GET /v1/food-types failed:",
        getAllResponse.status,
        errorText,
      );
      return [];
    } else {
      console.log(data);
    }

    return data;
  }

  useEffect(() => {
    async function init() {
      try {
        const containerIDData = await loadContainerID();
        setContainerID(containerIDData);
        const types = await loadFoodTypes();
        setFoodTypes(types);
      } catch (e) {
        console.error(e);
      }
    }
    void init();
  }, [shelves]);

  async function handleCount(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const globalId = (form.elements.namedItem("foodType") as HTMLSelectElement)
      .value;

    setCounting(true);

    const containerIDData = await loadContainerID();
    setContainerID(containerIDData);

    console.log("global id: " + globalId + " containerId: " + containerid);

    if (globalId == "blank" || containerid == 0) {
      return;
    }

    try {
      const getResponse = await fetch(
        `${API_BASE_URL}/v1/food/container/${containerid}/${globalId}`,
        { method: "GET" },
      );

      const data = (await getResponse.json()) as Array<{
        globalid: number;
        count: number;
      }>;
      let errorText = "";
      if (!getResponse.ok) {
        errorText = await getResponse.text();
        console.error(
          "GET /v1/food/container/" + containerid + "/" + globalId + "failed:",
          getResponse.status,
          errorText,
        );
      } else {
        console.log(
          "GET /v1/food/container/" +
            containerid +
            "/" +
            globalId +
            "succeeded:",
          getResponse.status,
          data,
        );

        setFoodTypeCount(data[0]?.count ?? 0);
      }
    } finally {
      setCounting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="mb-4 border-b border-gray-200 pb-2 text-xl font-semibold text-gray-700">
        {title}
      </h2>
      <form
        onSubmit={handleCount}
        className="rounded-xl border border-gray-200 bg-gray-50 p-4 shadow-sm"
      >
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-gray-700">Food Type</span>
          <select
            name="foodType"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            <option key="blank" value="blank">
              Choose a Food Type
            </option>
            {foodTypes.map((type) => (
              <option key={type.globalid} value={type.globalid}>
                {type.name}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={counting}
            className="rounded-lg bg-blue-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {counting ? "Counting..." : "Count"}
          </button>
          <div className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
            Count: {foodTypeCount}
          </div>
        </div>
      </form>
      <div className="space-y-4">
        {filteredShelves.map((shelf) => (
          <ShelfCard key={shelf.id} shelf={shelf} />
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
