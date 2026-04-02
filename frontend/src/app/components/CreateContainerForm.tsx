"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL} from "../lib/api";
import { useRouter } from "next/navigation";

export default function CreateContainerForm() {
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;

    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const containertype = (form.elements.namedItem("containertype") as HTMLInputElement)
      .value;
    const temperature = (
      form.elements.namedItem("temperature") as HTMLInputElement
    ).value;

    if (
      name == "" ||
      containertype == "blank" 
    ) {
      window.confirm("Missing Name or Container Type");
      return;
    }

    setLoading(true);
    const body: Record<string, unknown> = {
      name: name,
      temperature: temperature,
      containertype: containertype
    };

    let response: Response | null = null;
    try {
      response = await fetch(`${API_BASE_URL}/v1/container`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch {
      return;
    } finally {
      if (response?.ok) {
        form.reset();
        console.log("POST /v1/container succeeded:", response.status, body);

        window.confirm("container Saved!");
      }

      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <form onSubmit={handleSave} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Name*</span>
          <label htmlFor="rename-container-type-id" className="sr-only">
            Name*
          </label>
          <input
            id="create-container-name"
            type="text"
            name="name"
            placeholder="Name for your container"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Temperature</span>
          <label htmlFor="temperature" className="sr-only">
            Temperature
          </label>
          <input
              id="temperature"
              type="number"
              name="temperature"
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
        </div>
        
        <div className="flex flex-col gap-1">
          <span className="mb-1 text-gray-700">Container Type*</span>
          <select
            name="containertype"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
          >
            <option key="blank" value="blank">
              Choose a Container Type
            </option>
            <option key="Fridge" value="Fridge">
              Fridge
            </option>
            <option key="Freezer" value="Freezer">
              Freezer
            </option>
          </select>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Adding..." : "Add"}
        </button>
        {loading && <p className="text-sm text-gray-600">Adding details...</p>}
      </form>
    </div>
  );
}
