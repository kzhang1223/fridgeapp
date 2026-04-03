"use client";

import { Plus, Users, X } from "lucide-react";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "../../lib/api";
import type { Food, FridgeItem, Shelf } from "../types/types";
import { ItemBadge } from "./ItemBadge";

interface ShelfCardProps {
  shelf: Shelf;
  containerid: number;
  onDelete: () => void;
}

export function ShelfCard({ shelf, containerid, onDelete }: ShelfCardProps) {
  const router = useRouter();
  const [shelfItems, setShelfItems] = useState<FridgeItem[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showOwners, setShowOwners] = useState(false);
  const [owners, setOwners] = useState<
    Array<{ userid: number; username: string; color: string }>
  >([]);
  const [allUsers, setAllUsers] = useState<
    Array<{ userid: number; username: string }>
  >([]);
  const [selectedNewOwner, setSelectedNewOwner] = useState<string>("");
  const [isLoadingOwners, setIsLoadingOwners] = useState(false);
  const [isAddingOwner, setIsAddingOwner] = useState(false);

  async function handleDelete(): Promise<void> {
    setIsDeleting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/v1/shelf`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shelfid: shelf.id }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(
          `DELETE /v1/shelf (shelfid=${shelf.id}) failed:`,
          response.status,
          errorText,
        );
        return;
      }

      onDelete();
    } finally {
      setIsDeleting(false);
    }
  }

  const loadItems = useCallback(async (): Promise<FridgeItem[]> => {
    const foodOnShelfResponse = await fetch(
      `${API_BASE_URL}/v1/food/shelf/` + shelf.id,
      {
        method: "GET",
      },
    );
    const data = (await foodOnShelfResponse.json()) as FridgeItem[];

    if (!foodOnShelfResponse.ok) {
      const errorText = await foodOnShelfResponse.text();
      console.error(
        "GET /v1/food/shelf/" + shelf.id,
        foodOnShelfResponse.status,
        errorText,
      );
      return [];
    } else {
      console.log(data);
    }

    return data;
  }, [shelf.id]);

  const loadOwners = useCallback(async (): Promise<void> => {
    setIsLoadingOwners(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/v1/shelf/${shelf.id}/users?containerid=${containerid}`,
        { method: "GET" },
      );

      if (response.status === 404) {
        setOwners([]);
        return;
      }

      if (!response.ok) {
        console.error("Failed to load shelf owners", response.status);
        return;
      }

      const data = (await response.json()) as Array<{
        userid: number;
        username: string;
        color: string;
      }>;
      setOwners(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingOwners(false);
    }
  }, [containerid, shelf.id]);

  async function loadAllUsers(): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/v1/users`, {
        method: "GET",
      });

      if (!response.ok) {
        return;
      }

      const data = (await response.json()) as Array<{
        userid: number;
        username: string;
      }>;
      setAllUsers(data);
    } catch (error) {
      console.error(error);
    }
  }

  async function resetShelf() {
    const itemsData = await loadItems();
    setShelfItems(itemsData);
  }

  async function handleDateSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const shelfDate: string = (
      form.elements.namedItem("shelfDate") as HTMLInputElement
    ).value;

    if (!shelfDate) return;

    console.log(shelfDate);

    const response = await fetch(`${API_BASE_URL}/v1/query/food/` + shelfDate, {
      method: "GET",
    });

    const data = (await response.json()) as Food[];
    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        "GET /v1/query/food/" + shelfDate + " failed:",
        response.status,
        errorText,
      );
      return;
    } else {
      console.log(data);
    }

    const fridgeVersionData: FridgeItem[] = data.map((item) => ({
      foodid: item.foodid,
      name: item.name,
      quantity: item.quantity,
    }));

    console.log(fridgeVersionData);

    const tempItems: FridgeItem[] = [];
    const allowedIds = new Set(fridgeVersionData.map((item) => item.foodid));
    shelfItems.forEach((item: FridgeItem) => {
      if (allowedIds.has(item.foodid)) {
        tempItems.push(item);
      }
    });

    setShelfItems(tempItems);
    form.reset();
  }

  useEffect(() => {
    async function init() {
      const itemsData = await loadItems();
      setShelfItems(itemsData);
    }
    void init();
  }, [loadItems]);

  useEffect(() => {
    if (!showOwners) {
      return;
    }

    void loadOwners();
    void loadAllUsers();
  }, [showOwners, loadOwners]);

  async function handleAddOwner(): Promise<void> {
    if (!selectedNewOwner) {
      return;
    }

    setIsAddingOwner(true);
    try {
      const response = await fetch(`${API_BASE_URL}/v1/users/shelves`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shelfid: shelf.id,
          containerid: containerid,
          userid: Number(selectedNewOwner),
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(
          "POST /v1/users/shelves failed:",
          response.status,
          errorText,
        );
        return;
      }

      setSelectedNewOwner("");
      await loadOwners();
    } finally {
      setIsAddingOwner(false);
    }
  }

  async function handleRemoveOwner(userId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/v1/users/shelves`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shelfid: shelf.id,
        containerid: containerid,
        userid: userId,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        "DELETE /v1/users/shelves failed:",
        response.status,
        errorText,
      );
      return;
    }

    await loadOwners();
  }

  return (
    <div className="rounded-xl border border-gray-300 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium tracking-wider text-gray-500 uppercase">
          Shelf
        </h3>
        <form
          onSubmit={handleDateSubmit}
          className="mb-4 flex flex-wrap items-end gap-3"
        >
          <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
            Find Food That Will Expire By This Date
            <input
              type="date"
              name="shelfDate"
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </label>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
            >
              Find
            </button>
            <button
              type="button"
              onClick={resetShelf}
              className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
            >
              Reset
            </button>
          </div>
        </form>
        <button
          type="button"
          onClick={() => void handleDelete()}
          disabled={isDeleting || shelfItems.length > 0}
          title={
            shelfItems.length > 0
              ? "Remove all food from this shelf before deleting it"
              : "Delete this shelf"
          }
          aria-label="Delete this shelf"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-red-50 hover:text-red-500 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:outline disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X size={20} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => setShowOwners((previousState) => !previousState)}
          aria-label="Manage shelf owners"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline"
        >
          <Users size={20} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() =>
            router.push(`/create-food/${shelf.id}?containerid=${containerid}`)
          }
          aria-label="Add item to this shelf"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:outline"
        >
          <Plus size={20} aria-hidden />
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {shelfItems.length === 0 && (
          <span className="text-sm text-gray-400 italic">No items yet.</span>
        )}
        {shelfItems.map((item) => (
          <ItemBadge key={`${item.name}-${item.foodid}`} item={item} />
        ))}
      </div>
      {showOwners && (
        <div className="mt-4 border-t border-gray-200 pt-4">
          <h4 className="mb-2 text-sm font-semibold text-gray-700">
            Shelf Owners
          </h4>
          {isLoadingOwners ? (
            <p className="text-sm text-gray-400">Loading...</p>
          ) : (
            <ul className="mb-3 space-y-2">
              {owners.length === 0 && (
                <li className="text-sm text-gray-400 italic">No owners yet.</li>
              )}
              {owners.map((owner) => (
                <li
                  key={owner.userid}
                  className="flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: owner.color ?? "#6b7280" }}
                    >
                      {owner.username.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm text-gray-700">
                      {owner.username}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemoveOwner(owner.userid)}
                    className="text-xs text-red-500 hover:text-red-700"
                    aria-label={`Remove ${owner.username}`}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-2">
            <select
              value={selectedNewOwner}
              onChange={(event) => setSelectedNewOwner(event.target.value)}
              className="flex-1 rounded-lg border border-gray-300 px-2 py-1 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
            >
              <option value="">Add an owner...</option>
              {allUsers
                .filter(
                  (user) =>
                    !owners.some((owner) => owner.userid === user.userid),
                )
                .map((user) => (
                  <option key={user.userid} value={user.userid}>
                    {user.username}
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={() => void handleAddOwner()}
              disabled={!selectedNewOwner || isAddingOwner}
              className="rounded-lg bg-blue-500 px-3 py-1 text-sm font-semibold text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isAddingOwner ? "Adding..." : "Add"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
