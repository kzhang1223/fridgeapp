"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/api";
import { LeftSideBar } from "./components/leftSideBar/LeftSideBar";
import { RightSideBar } from "./components/rightSideBar/RightSideBar";
import { ShelfSection } from "./components/ShelfSection";
import { useFridgeState } from "./hooks/useFridgeState";

function foodTypeCountFromRow(
  row: Record<string, unknown> | undefined,
): number {
  if (!row) {
    return 0;
  }
  if (typeof row.count === "number") {
    return row.count;
  }
  return 0;
}

export default function FridgeViewPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const containeridParam = searchParams.get("containerid");
  const useridParam = searchParams.get("userid");

  const containerid = Number(containeridParam ?? -1); // -1 is invalid containerid
  const userid = Number(useridParam ?? -1); // -1 is invalid userid

  const [freezerId, setFreezerId] = useState<number | null>(null);

  const { shelves: fridgeShelves, refreshShelves: refreshFridgeShelves } =
    useFridgeState(containerid);
  const { shelves: freezerShelves, refreshShelves: refreshFreezerShelves } =
    useFridgeState(freezerId ?? -1); // -1 is invalid freezerid

  const [foodTypes, setFoodTypes] = useState<
    Array<{ name: string; globalid: number }>
  >([]);
  const [counting, setCounting] = useState(false);
  const [foodTypeCount, setFoodTypeCount] = useState(0);

  useEffect(() => {
    if (userid == -1) {
      router.push("/login");
      return;
    }

    if (containerid === -1) {
      router.push(`/allContainers?userid=${userid}`);
      return;
    }
  }, [userid, containerid, router]);

  useEffect(() => {
    if (userid === -1 || containerid === -1) {
      setFreezerId(null);
      return;
    }

    setFreezerId(null);

    async function loadFreezer(): Promise<void> {
      try {
        const response = await fetch(
          `${API_BASE_URL}/v1/fridge/${containerid}/freezer`,
          { method: "GET" },
        );

        if (response.status === 404) {
          setFreezerId(null);
          return;
        }

        if (!response.ok) {
          const errorText = await response.text();
          console.error(
            `GET /v1/fridge/${containerid}/freezer failed:`,
            response.status,
            errorText,
          );
          setFreezerId(null);
          return;
        }

        const data = (await response.json()) as Array<{ freezerid: number }>;
        if (!Array.isArray(data) || data.length === 0) {
          setFreezerId(null);
          return;
        }

        const first = data[0];
        if (first === undefined) {
          setFreezerId(null);
          return;
        }

        const id = first.freezerid;
        if (!Number.isInteger(id) || id <= 0) {
          setFreezerId(null);
          return;
        }

        setFreezerId(id);
      } catch (error) {
        console.error(error);
        setFreezerId(null);
      }
    }

    void loadFreezer();
  }, [containerid, userid]);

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
    }

    return data;
  }

  useEffect(() => {
    async function init() {
      try {
        const types = await loadFoodTypes();
        setFoodTypes(types);
      } catch (e) {
        console.error(e);
      }
    }
    void init();
  }, [fridgeShelves]);

  async function handleCount(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const globalId = Number(
      (form.elements.namedItem("foodType") as HTMLSelectElement).value,
    );

    if (globalId <= 0 || containerid === 0) {
      return;
    }

    const hasFreezer = freezerId != null && freezerId > 0;

    setCounting(true);
    try {
      const getResponse = fetch(
        `${API_BASE_URL}/v1/food/container/${containerid}/${globalId}`,
        { method: "GET" },
      );

      const [fridgeResponse, freezerResponse] = hasFreezer
        ? await Promise.all([
            getResponse,
            fetch(
              `${API_BASE_URL}/v1/food/container/${freezerId}/${globalId}`,
              { method: "GET" },
            ),
          ])
        : [await getResponse, null];

      if (!fridgeResponse.ok) {
        const errorText = await fridgeResponse.text();
        console.error(
          `GET /v1/food/container/${containerid}/${globalId} failed:`,
          fridgeResponse.status,
          errorText,
        );
        return;
      }

      const fridgeData = (await fridgeResponse.json()) as Array<
        Record<string, unknown>
      >;
      let total = foodTypeCountFromRow(fridgeData[0]);

      if (hasFreezer && freezerResponse) {
        if (!freezerResponse.ok) {
          const errorText = await freezerResponse.text();
          console.error(
            `GET /v1/food/container/${freezerId}/${globalId} failed:`,
            freezerResponse.status,
            errorText,
          );
        } else {
          const freezerData = (await freezerResponse.json()) as Array<
            Record<string, unknown>
          >;
          total += foodTypeCountFromRow(freezerData[0]);
        }
      }

      setFoodTypeCount(total);
    } finally {
      setCounting(false);
    }
  }

  if (!userid || !containeridParam) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 md:flex-row">
      <LeftSideBar containerid={containerid} userid={userid} />
      <main className="flex w-full flex-1 flex-col items-center p-6 md:w-3/5 md:p-10">
        <div className="w-full max-w-2xl">
          <h1 className="mb-6 text-2xl font-bold text-gray-800">My Fridge</h1>
          <form
            onSubmit={handleCount}
            className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-gray-700">
                {freezerId != null && freezerId > 0
                  ? "How many of this food type are in your fridge and freezer"
                  : "How many food in your fridge with this food type"}
              </span>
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
          <div className="flex flex-col gap-6 rounded-4xl border-8 border-gray-300 bg-gray-100 p-4 shadow-xl md:p-6">
            <ShelfSection
              title="Fridge"
              shelves={fridgeShelves}
              containerid={containerid}
              userid={userid}
              onShelfChanged={refreshFridgeShelves}
            />
            {freezerId != null && freezerId > 0 ? (
              <>
                <div className="h-4 w-full rounded-full bg-gray-300 shadow-inner" />
                <ShelfSection
                  title="Freezer"
                  shelves={freezerShelves}
                  containerid={freezerId}
                  userid={userid}
                  onShelfChanged={refreshFreezerShelves}
                />
              </>
            ) : null}
          </div>
        </div>
      </main>
      <RightSideBar />
    </div>
  );
}
