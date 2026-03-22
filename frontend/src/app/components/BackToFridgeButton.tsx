"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="flex items-center gap-2 px-4 py-2 rounded-2xl border border-gray-300 bg-white shadow hover:bg-gray-50 text-gray-700 font-semibold text-lg transition-colors"
    >
      <span className="text-xl">←</span>
      Back
    </button>
  );
}