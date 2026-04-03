"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { API_BASE_URL, type CreateContainerRequest } from "../lib/api";

function isBlank(value: string): boolean {
  return value.trim() === "";
}

function parseRequiredInt(value: string): number | null {
  if (isBlank(value)) {
    return null;
  }
  const n = Number(value);
  return n;
}

export default function CreateContainerForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userid = searchParams.get("userid");

  const [loading, setLoading] = useState(false);
  const [includesFreezer, setIncludesFreezer] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!userid) {
      setError("No user ID found. Please login and try again.");
      return;
    }

    const form = e.currentTarget;
    const getFormValue = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement).value.trim();

    const fridgeName = getFormValue("fridgeName");
    const fridgeTempRaw = getFormValue("fridgeTemperature");
    const fridgeDateLastCleaned = getFormValue("fridgeDateLastCleaned");
    const lastWaterFilter = getFormValue("lastdatewaterfilterswapped");

    if (isBlank(fridgeName)) {
      setError("Fridge name is required.");
      return;
    }
    const fridgeTemp = parseRequiredInt(fridgeTempRaw);
    if (fridgeTemp === null) {
      setError("Fridge temperature is required and must be a valid number.");
      return;
    }
    if (isBlank(fridgeDateLastCleaned)) {
      setError("Fridge date last cleaned is required.");
      return;
    }
    if (isBlank(lastWaterFilter)) {
      setError("Last water filter swap date is required.");
      return;
    }

    let freezerPayload: CreateContainerRequest["freezer"] = null;

    if (includesFreezer) {
      const freezerName = getFormValue("freezerName");
      const freezerTempRaw = getFormValue("freezerTemperature");
      const freezerDateLastCleaned = getFormValue("freezerDateLastCleaned");

      if (isBlank(freezerName)) {
        setError("Freezer name is required when including a freezer.");
        return;
      }
      const freezerTemp = parseRequiredInt(freezerTempRaw);
      if (freezerTemp === null) {
        setError(
          "Freezer temperature is required and must be a valid number when including a freezer.",
        );
        return;
      }
      if (isBlank(freezerDateLastCleaned)) {
        setError(
          "Freezer date last cleaned is required when including a freezer.",
        );
        return;
      }

      freezerPayload = {
        name: freezerName,
        temperature: freezerTemp,
        datelastcleaned: freezerDateLastCleaned,
      };
    }

    const body: CreateContainerRequest = {
      fridge: {
        name: fridgeName,
        temperature: fridgeTemp,
        datelastcleaned: fridgeDateLastCleaned,
        lastdatewaterfilterswapped: lastWaterFilter,
      },
      freezer: freezerPayload,
    };

    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/v1/users/${userid}/containers`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );

      if (!response.ok) {
        const data = (await response.json()) as {
          error?: string;
          message?: string;
        };
        setError(
          data.error ??
            (typeof data.message === "string" ? data.message : null) ??
            "Something went wrong. Please try again.",
        );
        return;
      }

      router.back();
    } catch {
      setError("Request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none";
  const labelClass = "mb-1 text-sm font-medium text-gray-700";

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <form onSubmit={handleSave} className="flex flex-col gap-6" noValidate>
        <fieldset className="flex flex-col gap-4">
          <legend className="text-base font-semibold text-gray-900">
            Fridge
          </legend>

          <div className="flex flex-col gap-1">
            <label htmlFor="fridgeName" className={labelClass}>
              Name *
            </label>
            <input
              id="fridgeName"
              minLength={1}
              maxLength={20}
              name="fridgeName"
              type="text"
              required
              placeholder="e.g. Kitchen Fridge"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="fridgeTemperature" className={labelClass}>
              Temperature (°C) *
            </label>
            <input
              id="fridgeTemperature"
              name="fridgeTemperature"
              type="number"
              required
              placeholder="e.g. 4"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="fridgeDateLastCleaned" className={labelClass}>
              Date Last Cleaned *
            </label>
            <input
              id="fridgeDateLastCleaned"
              name="fridgeDateLastCleaned"
              type="date"
              required
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="lastdatewaterfilterswapped" className={labelClass}>
              Last Water Filter Swap *
            </label>
            <input
              id="lastdatewaterfilterswapped"
              name="lastdatewaterfilterswapped"
              type="date"
              required
              className={inputClass}
            />
          </div>
        </fieldset>

        <div className="flex items-center gap-3">
          <input
            id="includesFreezer"
            type="checkbox"
            checked={includesFreezer}
            onChange={(e) => setIncludesFreezer(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-500 focus:ring-blue-400"
          />
          <label
            htmlFor="includesFreezer"
            className="text-sm font-medium text-gray-700"
          >
            Include a Freezer?
          </label>
        </div>

        {includesFreezer && (
          <fieldset className="flex flex-col gap-4 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <legend className="text-base font-semibold text-gray-900">
              Freezer
            </legend>

            <div className="flex flex-col gap-1">
              <label htmlFor="freezerName" className={labelClass}>
                Name *
              </label>
              <input
                id="freezerName"
                name="freezerName"
                type="text"
                required
                placeholder="e.g. Kitchen Freezer"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="freezerTemperature" className={labelClass}>
                Temperature (°C) *
              </label>
              <input
                id="freezerTemperature"
                name="freezerTemperature"
                type="number"
                required
                placeholder="e.g. -18"
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="freezerDateLastCleaned" className={labelClass}>
                Date Last Cleaned *
              </label>
              <input
                id="freezerDateLastCleaned"
                name="freezerDateLastCleaned"
                type="date"
                required
                className={inputClass}
              />
            </div>
          </fieldset>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-lg bg-blue-500 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Adding..." : "Add"}
        </button>
      </form>
    </div>
  );
}
