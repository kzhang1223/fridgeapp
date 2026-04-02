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
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingFilter, setLoadingFilter] = useState(false);
  const [firstFilter, setFirstFilter] = useState(true);
  const [currentFilters, setCurrentFilters] = useState<Filter[]>([]);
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

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loadingSave) return;
    const form = e.currentTarget;
    const userId = (form.elements.namedItem("users") as HTMLSelectElement)
      .value;
    if (!userId) {
      alert("Please select a user");
      return;
    }
    setLoadingSave(true);

    const body: Record<string, unknown> =
      //TODO: update when needed
      {
        containerid: containerid,
      };

    let response: Response | null = null;
    try {
      response = await fetch(`${API_BASE_URL}/v1/users/${userId}/containers`, {
        //TODO: update when needed
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch {
      return;
    } finally {
      if (response?.ok) {
        form.reset();
        console.log(
          "POST /v1/users/${userId}/containers succeeded:",
          response.status,
          body,
        );
        window.confirm("User Added!");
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
        window.confirm("Missing Logic");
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
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <form onSubmit={handleSave} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Add User to Fridge/Freezer</span>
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
          className="mt-2 rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loadingSave ? "Saving user..." : "Save user"}
        </button>
      </form>
      <form onSubmit={handleFilter} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Attribute</span>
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
            <span className="mb-1 text-gray-700">AND or OR</span>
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
          <span className="mb-1 text-gray-700">Value:</span>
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
          className="mt-2 rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loadingFilter ? "Filtering..." : "Add Filter"}
        </button>
      </form>
      <button
        type="button"
        onClick={handleReset}
        className="rounded-lg bg-red-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600"
      >
        Reset
      </button>
      <p>Current Filters</p>
      <ul>
        {currentFilters.map((filter, index) => (
          <li key={index}>
            {index > 0 ? `${filter.logic ?? "AND"} ` : ""}
            {filter.attribute}: {filter.value}
          </li>
        ))}
      </ul>
    </div>
  );
}
