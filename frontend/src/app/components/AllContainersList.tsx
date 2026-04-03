"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/api";
import type { UserFridge } from "../allContainers/types/types";

type ContainerApiRow = {
  containerid: number;
  url: string;
  name: string;
  datelastcleaned: string;
  temperature: number;
  containertype: string;
};

function isContainerApiRow(value: unknown): value is ContainerApiRow {
  if (value === null || typeof value !== "object") {
    return false;
  }
  const r = value as Record<string, unknown>;
  return (
    typeof r.containerid === "number" &&
    typeof r.url === "string" || typeof r.url === "undefined"  || r.url === null &&
    typeof r.name === "string" &&
    typeof r.datelastcleaned === "string" &&
    typeof r.temperature === "number" &&
    typeof r.containertype === "string"
  );
}

export default function AllContainersList() {
  const searchParams = useSearchParams();
  const userid = searchParams.get("userid");
  const router = useRouter();
  const [containers, setContainers] = useState<ContainerApiRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchContainers = useCallback(async () => {
    if (!userid) {
      router.push("/login");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const userFridgesResponse = await fetch(
        `${API_BASE_URL}/v1/users/${userid}/fridges`,
      );
      if (!userFridgesResponse.ok) {
        throw new Error("Could not load your fridges.");
      }

      const userFridgesData = (await userFridgesResponse.json()) as unknown;
      if (!Array.isArray(userFridgesData)) {
        throw new Error("Unexpected response when loading fridges.");
      }

      const links = userFridgesData as UserFridge[];

      const results = await Promise.all(
        links.map(async (userFridges) => {
          const response = await fetch(
            `${API_BASE_URL}/v1/container/${userFridges.fridgeid}`,
          );
          if (!response.ok) {
            throw new Error(
              `Could not load container ${String(userFridges.fridgeid)}.`,
            );
          }
          const body = (await response.json()) as unknown;
          const raw: unknown = Array.isArray(body)
            ? (body[0] as unknown)
            : body;

          console.log(raw); // !!! Remove
          
          if (!isContainerApiRow(raw)) {
            throw new Error("Unexpected container response shape.");
          }
          return raw;
        }),
      );

      setContainers(results);
    } catch (e) {
      setContainers([]);
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [userid]);

  useEffect(() => {
    void fetchContainers();
  }, [fetchContainers]);

  if (loading) {
    return (
      <p className="text-center text-gray-600" aria-live="polite">
        Loading containers…
      </p>
    );
  }

  if (error) {
    return (
      <p className="text-center text-red-600" role="alert">
        {error}
      </p>
    );
  }

  if (!userid) {
    return (
      <p className="text-center text-gray-600">
        Sign in to see your containers.
      </p>
    );
  }

  if (containers.length === 0) {
    return <p className="text-center text-gray-600">No containers yet.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {containers.map((container) => (
        <button
          key={container.containerid}
          type="button"
          onClick={() =>
            router.push(
              `/fridges?containerid=${String(container.containerid)}&userid=${userid}`,
            )
          }
          className="w-full rounded-2xl border border-gray-200 bg-white p-6 text-lg font-semibold text-gray-700 shadow-sm"
        >
          {container.name}
        </button>
      ))}
    </div>
  );
}
