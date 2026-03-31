"use client";
import { ArrowLeft } from "lucide-react";

export function BackButton() {
  return (
    <button className="mt-8 flex items-center gap-2 font-medium text-gray-600 hover:text-gray-800">
      <ArrowLeft size={20} />
      <span>Back</span>
    </button>
  );
}
