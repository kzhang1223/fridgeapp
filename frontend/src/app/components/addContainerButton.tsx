"use client";

import { useRouter } from "next/navigation";

export default function AddContainerButton() {
  const router = useRouter();

  const handleBack = () => {
    router.push("/recipesPage"); //TODO: update to change to add Container Page
  };

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="inline-flex items-center justify-center rounded-lg bg-green-500 px-5 py-2 text-sm font-medium text-white shadow-sm transition-colors duration-200 hover:bg-green-600 focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-2 focus-visible:outline-none active:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      +
    </button>
  );
}
