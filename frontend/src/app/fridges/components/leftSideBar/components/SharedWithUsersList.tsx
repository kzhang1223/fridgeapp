"use client";

import { UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";

/**
 * Example component for the shared with sidebar.
 * TODO: Implement backend data fetching to get users who
 *       share this fridge.
 */
export function SharedWithUsersList() {
  const router = useRouter();

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-gray-800">Shared With</h2>
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-600">
            A
          </div>
          <span className="font-medium text-gray-700">Alice</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-bold text-green-600">
            B
          </div>
          <span className="font-medium text-gray-700">Bob</span>
        </div>

        <button
          onClick={() => {
            router.push("/add-user");
          }}
          className="mt-2 flex items-center gap-2 font-medium text-blue-600 hover:text-blue-700"
        >
          <UserPlus size={20} />
          <span>Add User</span>
        </button>
      </div>
    </div>
  );
}
