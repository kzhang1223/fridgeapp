"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL, type User } from "../lib/api";

interface Filter {
  attribute: string;
  value: string;
  logic?: string;
}

export default function InputIDForm() {
  const searchParams = useSearchParams();
  const containerid = searchParams.get("containerid");
  const [shelves, setShelves] = useState<Array<{ shelfid: number }>>([]);
  const [selectedShelfId, setSelectedShelfId] = useState<string>("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingFilter, setLoadingFilter] = useState(false);
  const [firstFilter, setFirstFilter] = useState(true);
  const [currentFilters, setCurrentFilters] = useState<Filter[]>([]);
  const [usersWithAllShelves, setUsersWithAllShelves] = useState<
    Array<{ userid: number; username: string }>
  >([]);
  const userAttributes = ["username", "firstname", "lastname"];

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/v1/users`);
      console.log("Fetch status:", res.status);
      const data: User[] = (await res.json()) as User[];
      setUsers(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchUsers();
    setFirstFilter(true);
  }, [fetchUsers]);

  useEffect(() => {
    if (!containerid) {
      return;
    }

    async function loadShelves(): Promise<void> {
      try {
        const response = await fetch(
          `${API_BASE_URL}/v1/fridge/${containerid}/shelves`,
        );

        if (response.status === 404) {
          setShelves([]);
          return;
        }

        if (!response.ok) {
          console.error("GET /v1/fridge/{containerid}/shelves failed:");
          return;
        }

        const data = (await response.json()) as Array<{
          fridgeid: number;
          shelfid: number;
        }>;
        setShelves(data.map((shelf) => ({ shelfid: shelf.shelfid })));
      } catch (error) {
        console.error(error);
      }
    }

    void loadShelves();
  }, [containerid]);

  async function handleSave(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loadingSave) return;
    const form = e.currentTarget;
    const userId = (form.elements.namedItem("users") as HTMLSelectElement)
      .value;
    if (!userId || !selectedShelfId || !containerid) {
      alert("Please select a user and a shelf");
      return;
    }
    setLoadingSave(true);

    let response: Response | null = null;
    try {
      response = await fetch(`${API_BASE_URL}/v1/users/shelves`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shelfid: Number(selectedShelfId),
          containerid: Number(containerid),
          userid: Number(userId),
        }),
      });
    } catch {
      return;
    } finally {
      if (response?.ok) {
        form.reset();
        setSelectedShelfId("");
        window.confirm("User added to shelf!");
      }
      setLoadingSave(false);
    }
  }

  async function handleFilter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loadingFilter) return;
    const form = e.currentTarget;

    let filter: Filter;

    const attribute = (
      form.elements.namedItem("attribute") as HTMLSelectElement
    ).value;

    const value = (form.elements.namedItem("value") as HTMLSelectElement).value;

    if (!firstFilter) {
      const logic = (form.elements.namedItem("logic") as HTMLSelectElement)
        .value;

      filter = {
        attribute: attribute,
        value: value,
        logic: logic,
      };
      if (logic == "blank") {
        window.confirm("Missing AND or OR");
        return;
      }
    } else {
      filter = {
        attribute: attribute,
        value: value,
      };
      if (attribute == "blank" || value == "") {
        window.confirm("Missing Attribute or Value");
        return;
      }
    }

    const nextFilters = [...currentFilters, filter];
    setCurrentFilters(nextFilters);

    console.log(nextFilters);

    const params = new URLSearchParams();
    nextFilters.forEach((f, index) => {
      params.set(`filters[${index}][attribute]`, f.attribute);
      params.set(`filters[${index}][value]`, f.value);
      if (f.logic) {
        params.set(`filters[${index}][logic]`, f.logic.toUpperCase());
      }
    });

    setLoadingFilter(true);
    const url = `${API_BASE_URL}/v1/users/filter?${params.toString()}`;

    let response: Response | null = null;
    try {
      response = await fetch(url, {
        method: "GET",
      });
    } catch (e) {
      console.error(e);
      return;
    }

    if (response?.ok) {
      const data = (await response.json()) as Array<User>;

      console.log("GET /v1/users/filter succeeded:", response.status, data);

      setUsers(data);
    } else {
      window.confirm("No values found");
    }

    form.reset();
    setLoadingFilter(false);
    setFirstFilter(false);
  }

  async function handleReset() {
    setCurrentFilters([]);
    await fetchUsers();
    setFirstFilter(true);
    setUsersWithAllShelves([]);
  }

  async function handleDivision() {
    console.log("container id: " + containerid);
    const getAllResponse = await fetch(
      `${API_BASE_URL}/v1/users/1/allshelves`,
      {
        method: "GET",
      },
    );

    const data = (await getAllResponse.json()) as Array<{
      userid: number;
      username: string;
    }>;
    if (!getAllResponse.ok) {
      const errorText = await getAllResponse.text();
      console.error(
        "GET /v1/users/" + containerid + "/allshelves failed:",
        getAllResponse.status,
        errorText,
      );
      return [];
    } else {
      console.log(data);
    }

    setUsersWithAllShelves(data);
  }

  return (
    <div className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-gray-100 bg-gray-50 p-4"
      >
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-sm font-medium text-gray-700">
            Add User to Shelf
          </span>
          <select
            name="shelf"
            required
            value={selectedShelfId}
            onChange={(e) => setSelectedShelfId(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            <option value="">Select Shelf</option>
            {shelves.map((shelf) => (
              <option key={shelf.shelfid} value={shelf.shelfid}>
                Shelf {shelf.shelfid}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-sm font-medium text-gray-700">User</span>
          <select
            name="users"
            required
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            <option value="">Select User</option>
            {users.map((user) => (
              <option key={user.userid} value={user.userid}>
                {user.username}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={loadingSave}
          className="w-full rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loadingSave ? "Saving user..." : "Save user"}
        </button>
      </form>
      <form
        onSubmit={handleFilter}
        className="space-y-4 rounded-xl border border-gray-100 bg-gray-50 p-4"
      >
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-sm font-medium text-gray-700">
            Attribute
          </span>
          <select
            name="attribute"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            <option key="blank" value="blank">
              Choose a Attribute to Filter By
            </option>
            {userAttributes.map((attribute) => (
              <option key={attribute} value={attribute}>
                {attribute}
              </option>
            ))}
          </select>
        </div>
        {firstFilter ? (
          <div></div>
        ) : (
          <div className="flex flex-col gap-1">
            <span className="mb-1 text-sm font-medium text-gray-700">
              AND or OR
            </span>
            <select
              name="logic"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
            >
              <option key="blank" value="blank">
                AND or OR
              </option>
              <option key="and" value="and">
                AND
              </option>
              <option key="or" value="or">
                OR
              </option>
            </select>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <span className="mb-1 text-sm font-medium text-gray-700">Value</span>
          <label htmlFor="rename-food-type-id" className="sr-only">
            Value
          </label>
          <input
            id="values-for-attribute"
            type="text"
            name="value"
            placeholder="Value to Filter With"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loadingFilter}
          className="w-full rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loadingFilter ? "Filtering..." : "Add Filter"}
        </button>
      </form>
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg bg-red-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={handleDivision}
          className="rounded-lg bg-green-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-green-600"
        >
          Find Users With All Shelves
        </button>
      </div>

      <div className="space-y-2 rounded-xl border border-gray-100 bg-gray-50 p-4">
        <p className="text-sm font-semibold text-gray-800">Current Filters</p>
        <ul className="space-y-1 text-sm text-gray-700">
          {currentFilters.length === 0 ? (
            <li className="text-gray-500">No filters added yet.</li>
          ) : (
            currentFilters.map((filter, index) => (
              <li
                key={index}
                className="rounded-md border border-gray-200 bg-white px-3 py-2"
              >
                {index > 0 ? `${filter.logic ?? "AND"} ` : ""}
                {filter.attribute}: {filter.value}
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="space-y-2 rounded-xl border border-gray-100 bg-gray-50 p-4">
        <p className="text-sm font-semibold text-gray-800">
          Users With All Shelves
        </p>
        <ul className="space-y-1 text-sm text-gray-700">
          {usersWithAllShelves.length === 0 ? (
            <li className="text-gray-500">No users loaded yet.</li>
          ) : (
            usersWithAllShelves.map((user) => (
              <li
                key={user.userid}
                className="rounded-md border border-gray-200 bg-white px-3 py-2"
              >
                Username: {user.username}
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
