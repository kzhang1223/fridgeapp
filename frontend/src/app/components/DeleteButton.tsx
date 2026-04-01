"use client";

import { useRouter } from "next/navigation";
import { API_BASE_URL } from "../lib/api";

export default function DeleteButton({ id }: { id?: string }) {
  const router = useRouter();

  async function handleDelete(): Promise<void> {
    const getAllResponse = await fetch(`${API_BASE_URL}/v1/food/` + id, {
      method: "DELETE",
    });

    if (!getAllResponse.ok) {
      const errorText = await getAllResponse.text();
      console.error(
        "DELETE /v1/food/" + id + "failed:",
        getAllResponse.status,
        errorText,
      );
      return;
    } else {
      const data = (await getAllResponse.json()) as string;
      console.log(data);
    }

    router.back();
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      className="inline-flex items-center justify-center rounded-lg bg-red-500 px-5 py-2 text-sm font-medium text-white shadow-sm transition-colors duration-200 hover:bg-red-600 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      Delete
    </button>
  );
}
