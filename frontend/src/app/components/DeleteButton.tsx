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
      className="flex items-center gap-2 rounded-2xl border border-gray-300 bg-white px-4 py-2 text-lg font-semibold text-gray-700 shadow transition-colors hover:bg-gray-50"
    >
      Delete
    </button>
  );
}
