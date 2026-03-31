"use client";

import { useRouter } from "next/navigation";

export default function ToRecipeTableButton() {
  const router = useRouter();

  const handleBack = () => {
    router.push("/recipesMenu");
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex items-center justify-center rounded-lg bg-purple-500 px-5 py-2 text-sm font-medium text-white shadow-sm transition-colors duration-200 hover:bg-purple-600 focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      Recipe Table
    </button>
  );
}
